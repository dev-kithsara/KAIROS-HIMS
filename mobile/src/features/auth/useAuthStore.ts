// src/features/auth/useAuthStore.ts
import { create } from 'zustand';
import { extractApiErrorMessage, setUnauthorizedHandler } from '@/shared/api/client';
import { loginStaff } from './authApi';
import { clearAuthSession, loadAuthSession, saveAuthSession } from './storage';
import { AuthUser } from './types';

const ROLE_BLOCKED_MESSAGE =
    'This mobile app is restricted to Hospital Staff members. Please use the KAIROS Web Portal for Management, Investigation, or Admin tasks.';

interface AuthState {
    user: AuthUser | null;
    token: string | null;
    isHydrated: boolean;
    isLoading: boolean;
    error: string | null;
    hydrate: () => Promise<void>;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isHydrated: false,
    isLoading: false,
    error: null,

    hydrate: async () => {
        try {
            const session = await loadAuthSession();
            if (session) {
                set({
                    user: session.user,
                    token: session.token,
                    isHydrated: true,
                });
            } else {
                set({ user: null, token: null, isHydrated: true });
            }
        } catch {
            set({ user: null, token: null, isHydrated: true });
        }
    },

    login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
            const { user, token } = await loginStaff({ email, password });

            // Strict Role Verification: Only STAFF permitted on mobile reporting app
            if (user.role !== 'STAFF') {
                await clearAuthSession();
                set({
                    user: null,
                    token: null,
                    isLoading: false,
                    error: ROLE_BLOCKED_MESSAGE,
                });
                return false;
            }

            await saveAuthSession(token, user);
            set({
                user,
                token,
                isLoading: false,
                error: null,
            });
            return true;
        } catch (err) {
            set({
                isLoading: false,
                error: extractApiErrorMessage(err, 'Invalid email or password.'),
            });
            return false;
        }
    },

    logout: async () => {
        await clearAuthSession();
        set({ user: null, token: null, error: null });
    },

    clearError: () => set({ error: null }),
}));

// Register global 401 session-expiry handler once
setUnauthorizedHandler(() => {
    void useAuthStore.getState().logout();
});