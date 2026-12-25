// src/features/offline-sync/useOfflineStore.ts
import { create } from "zustand";
import * as Crypto from "expo-crypto";
import { queryClient } from "@/shared/api/queryClient";
import { extractApiErrorMessage } from "@/shared/api/client";
import { submitIncidentReport } from "@/features/incident-report/incidentReportApi";
import { SubmitIncidentPayload } from "@/features/incident-report/types";
import {
  clearDraftFromDb,
  enqueueSubmissionInDb,
  getQueuedSubmissionsFromDb,
  loadDraftFromDb,
  markQueueItemFailedInDb,
  removeQueueItemFromDb,
  saveDraftToDb,
} from "./database";
import {
  deleteLocalEvidenceFiles,
  persistEvidenceFilesLocally,
} from "./offlineFiles";
import { QueuedIncidentSubmission, SavedIncidentDraft } from "./types";

interface OfflineState {
  isOffline: boolean;
  isSyncing: boolean;
  draft: SavedIncidentDraft | null;
  queue: QueuedIncidentSubmission[];
  lastSyncedAt: string | null;
  setOffline: (offline: boolean) => void;
  refreshLocalState: (userId: number) => Promise<void>;
  saveDraft: (draft: SavedIncidentDraft) => Promise<void>;
  clearDraft: (userId: number) => Promise<void>;
  enqueueSubmission: (
    userId: number,
    payload: Omit<SubmitIncidentPayload, "clientSubmissionId">,
  ) => Promise<QueuedIncidentSubmission>;
  syncQueue: (userId: number) => Promise<{ syncedCount: number }>;
  resetMemoryState: () => void;
}

export const useOfflineStore = create<OfflineState>((set, get) => ({
  isOffline: false,
  isSyncing: false,
  draft: null,
  queue: [],
  lastSyncedAt: null,

  setOffline: (offline) => set({ isOffline: offline }),

  refreshLocalState: async (userId: number) => {
    const [draft, queue] = await Promise.all([
      loadDraftFromDb(userId),
      getQueuedSubmissionsFromDb(userId),
    ]);
    set({ draft, queue });
  },

  saveDraft: async (draft: SavedIncidentDraft) => {
    await saveDraftToDb(draft);
    set({ draft });
  },

  clearDraft: async (userId: number) => {
    await clearDraftFromDb(userId);
    set({ draft: null });
  },

  enqueueSubmission: async (userId, payload) => {
    const clientSubmissionId = Crypto.randomUUID();
    const persistedFiles = persistEvidenceFilesLocally(
      clientSubmissionId,
      payload.files,
    );

    const queuedItem: QueuedIncidentSubmission = {
      id: clientSubmissionId,
      userId,
      title: payload.title,
      description: payload.description,
      severity: payload.severity,
      category: payload.category,
      location: payload.location,
      departmentId: payload.departmentId,
      occurredAt: payload.occurredAt,
      files: persistedFiles,
      retryCount: 0,
      lastError: null,
      createdAt: new Date().toISOString(),
    };

    await enqueueSubmissionInDb(queuedItem);
    const updatedQueue = await getQueuedSubmissionsFromDb(userId);
    set({ queue: updatedQueue });
    return queuedItem;
  },

  syncQueue: async (userId: number) => {
    const { isSyncing, isOffline } = get();
    if (isSyncing || isOffline) return { syncedCount: 0 };

    const pending = await getQueuedSubmissionsFromDb(userId);
    if (pending.length === 0) {
      set({ queue: [] });
      return { syncedCount: 0 };
    }

    set({ isSyncing: true });
    let syncedCount = 0;

    try {
      for (const item of pending) {
        if (get().isOffline) break;
        try {
          await submitIncidentReport({
            title: item.title,
            description: item.description,
            severity: item.severity,
            category: item.category,
            location: item.location,
            departmentId: item.departmentId,
            occurredAt: item.occurredAt,
            files: item.files,
            clientSubmissionId: item.id,
          });

          deleteLocalEvidenceFiles(item.files);
          await removeQueueItemFromDb(item.id);
          syncedCount += 1;
        } catch (err) {
          await markQueueItemFailedInDb(
            item.id,
            extractApiErrorMessage(
              err,
              "Sync failed; will retry automatically.",
            ),
          );
        }
      }

      const remaining = await getQueuedSubmissionsFromDb(userId);
      set({
        queue: remaining,
        isSyncing: false,
        lastSyncedAt:
          syncedCount > 0 ? new Date().toISOString() : get().lastSyncedAt,
      });

      if (syncedCount > 0) {
        await queryClient.invalidateQueries({ queryKey: ["my-incidents"] });
      }
    } finally {
      set({ isSyncing: false });
    }

    return { syncedCount };
  },

  resetMemoryState: () =>
    set({ draft: null, queue: [], isSyncing: false, lastSyncedAt: null }),
}));
