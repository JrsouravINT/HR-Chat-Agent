import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Authentication API
export interface LoginRequest {
    email: string;
    password: string;
}

export interface SignupRequest {
    email: string;
    password: string;
    confirm_password: string;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
    user: {
        id: string;
        email: string;
        role: string;
    };
}

const authApi = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const signup = async (data: SignupRequest): Promise<AuthResponse> => {
    const response = await authApi.post('/auth/signup', data);
    return response.data;
};

export const login = async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await authApi.post('/auth/login', data);
    return response.data;
};

export const logout = async (token: string): Promise<void> => {
    await authApi.post('/auth/logout', {}, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const getCurrentUser = async (token: string) => {
    const response = await authApi.get('/auth/me', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};
