import axios from 'axios';
import type { AuthUser } from './authTypes';

const api = axios.create({ baseURL: '/api' });

export interface AuthResponse {
  token: string;
  user:  AuthUser;
}

export const authApi = {
  register: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/register', { name, email, password });
    return data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
    return data;
  },

  me: async (token: string): Promise<AuthUser> => {
    const { data } = await api.get<{ user: AuthUser }>('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.user;
  },
};
