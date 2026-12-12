import { api } from '../api/axios';
import type {
  AuthUser,
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
} from '../types/auth';

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/auth/login', credentials);

    return data;
  },

  async register(credentials: RegisterCredentials): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>(
      '/auth/register',
      credentials
    );

    return data;
  },

  async me(): Promise<AuthUser> {
    const { data } = await api.get<{ user: AuthUser }>('/auth/me');

    return data.user;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
};
