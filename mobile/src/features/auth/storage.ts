// src/features/auth/storage.ts
import * as SecureStore from 'expo-secure-store';
import { AUTH_TOKEN_KEY } from '@/shared/api/client';
import { AuthUser } from './types';

const AUTH_USER_KEY = 'kairos_auth_user';

export async function saveAuthSession(token: string, user: AuthUser): Promise<void> {
    await Promise.all([
        SecureStore.setItemAsync(AUTH_TOKEN_KEY, token),
        SecureStore.setItemAsync(AUTH_USER_KEY, JSON.stringify(user)),
    ]);
}

export async function loadAuthSession(): Promise<{
    token: string;
    user: AuthUser;
} | null> {
    const [token, rawUser] = await Promise.all([
        SecureStore.getItemAsync(AUTH_TOKEN_KEY),
        SecureStore.getItemAsync(AUTH_USER_KEY),
    ]);

    if (!token || !rawUser) return null;

    try {
        const user = JSON.parse(rawUser) as AuthUser;
        if (!user?.id || user.role !== 'STAFF') {
            await clearAuthSession();
            return null;
        }
        return { token, user };
    } catch {
        await clearAuthSession();
        return null;
    }
}

export async function clearAuthSession(): Promise<void> {
    await Promise.all([
        SecureStore.deleteItemAsync(AUTH_TOKEN_KEY),
        SecureStore.deleteItemAsync(AUTH_USER_KEY),
    ]);
}