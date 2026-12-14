// src/features/auth/types.ts
export type UserRole =
    | 'STAFF'
    | 'MANAGER'
    | 'INVESTIGATOR'
    | 'ACTION_OWNER'
    | 'ADMIN';

export interface AuthUser {
    id: number;
    email: string;
    name: string;
    role: UserRole;
    departmentId: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface LoginApiResponse {
    success: boolean;
    message: string;
    data: {
        user: AuthUser;
        token: string;
    };
}