import { api, TOKEN_KEY } from '../api/axios';
import type { AuthUser, LoginCredentials, LoginResponse } from '../types/auth';

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/auth/login', credentials);

    if (!data.access_token) throw new Error('Resposta de login sem token.');

    localStorage.setItem(TOKEN_KEY, data.access_token);

    return data;
  },

  async me(): Promise<AuthUser> {
    const { data } = await api.get<{ user: AuthUser }>('/auth/me');

    return data.user;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout').catch(() => undefined);

    localStorage.removeItem(TOKEN_KEY);
  },

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
};