export type AuthMode = 'anonymous' | 'guest' | 'authenticated';

export interface User {
    id: number;
    name: string;
    email: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface LoginResponse {
    success: boolean;
    user: User;
}

export interface SessionResponse {
    authenticated: boolean;
    user_id: number;
    name: string;
}

export interface LogoutResponse {
    success: boolean;
}