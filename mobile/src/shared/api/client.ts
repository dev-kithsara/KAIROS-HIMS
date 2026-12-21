// src/shared/api/client.ts
import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from './config';

export const AUTH_TOKEN_KEY = 'kairos_auth_token';

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
    unauthorizedHandler = handler;
}

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
        Accept: 'application/json',
        'Bypass-Tunnel-Reminder': 'true',
    },
});

// Request Interceptor: Attach JWT from Expo SecureStore automatically
apiClient.interceptors.request.use(
    async (config) => {
        const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 session expiry cleanly
apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<{ message?: string }>) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url ?? '';

        // Avoid triggering logout loop during a failed /auth/login attempt
        if (status === 401 && !requestUrl.includes('/auth/login')) {
            unauthorizedHandler?.();
        }

        return Promise.reject(error);
    }
);

export function extractApiErrorMessage(
    error: unknown,
    fallback = 'Something went wrong. Please try again.'
): string {
    if (axios.isAxiosError(error)) {
        const serverMessage = (error.response?.data as { message?: string } | undefined)
            ?.message;
        if (serverMessage) return serverMessage;
        if (error.code === 'ECONNABORTED') {
            return 'Request timed out. Check your hospital Wi-Fi connection.';
        }
        if (!error.response) {
            return `Cannot reach KAIROS server (${API_BASE_URL}). Verify PC & phone are on the same Wi-Fi.`;
        }
    }
    if (error instanceof Error && error.message) {
        return error.message;
    }
    return fallback;
}