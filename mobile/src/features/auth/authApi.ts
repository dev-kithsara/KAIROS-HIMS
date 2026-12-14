// src/features/auth/authApi.ts
import { apiClient } from '@/shared/api/client';
import { LoginApiResponse, LoginPayload } from './types';

export async function loginStaff(payload: LoginPayload): Promise<LoginApiResponse['data']> {
    const response = await apiClient.post<LoginApiResponse>('/auth/login', {
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
    });
    return response.data.data;
}