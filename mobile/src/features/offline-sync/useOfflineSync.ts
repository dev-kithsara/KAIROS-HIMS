// src/features/offline-sync/useOfflineSync.ts
import { useEffect } from "react";
import { AppState, AppStateStatus } from "react-native";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { onlineManager } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth";
import { useOfflineStore } from "./useOfflineStore";

function computeIsOffline(state: NetInfoState): boolean {
  if (state.isConnected === false) return true;
  if (state.isInternetReachable === false) return true;
  return false;
}

/**
 * Global Hospital Wi-Fi Resiliency Hook.
 * Mount once at the root layout to:
 * 1. Keep TanStack Query onlineManager synced with real NetInfo state
 * 2. Hydrate SQLite drafts & queued submissions for the logged-in staff user
 * 3. Automatically flush the offline queue on Wi-Fi reconnect & app foreground
 */
export function useOfflineSync() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setOffline = useOfflineStore((state) => state.setOffline);
  const refreshLocalState = useOfflineStore((state) => state.refreshLocalState);
  const syncQueue = useOfflineStore((state) => state.syncQueue);
  const resetMemoryState = useOfflineStore((state) => state.resetMemoryState);

  // 1. Real-time NetInfo listener
  useEffect(() => {
    const handleNetChange = (state: NetInfoState) => {
      const offline = computeIsOffline(state);
      setOffline(offline);
      onlineManager.setOnline(!offline);

      if (!offline && user?.id && token) {
        void syncQueue(user.id);
      }
    };

    void NetInfo.fetch().then(handleNetChange);
    const unsubscribe = NetInfo.addEventListener(handleNetChange);
    return () => unsubscribe();
  }, [user?.id, token, setOffline, syncQueue]);

  // 2. Load SQLite draft & pending queue when staff logs in
  useEffect(() => {
    if (user?.id && token) {
      void refreshLocalState(user.id).then(() => {
        if (!useOfflineStore.getState().isOffline) {
          void syncQueue(user.id);
        }
      });
    } else {
      resetMemoryState();
    }
  }, [user?.id, token, refreshLocalState, syncQueue, resetMemoryState]);

  // 3. Re-attempt sync when app returns from background
  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (nextState === "active" && user?.id && token) {
          void refreshLocalState(user.id);
          if (!useOfflineStore.getState().isOffline) {
            void syncQueue(user.id);
          }
        }
      },
    );
    return () => subscription.remove();
  }, [user?.id, token, refreshLocalState, syncQueue]);
}
