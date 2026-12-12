import { api, TOKEN_KEY } from '../api/axios';
import type {
  AuthUser,
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
} from '../types/auth';

function persistSession(response: LoginResponse): LoginResponse {
  if (!response.access_token) {
    throw new Error('Resposta de autenticação sem token.');
  }

  localStorage.setItem(TOKEN_KEY, response.access_token);

  return response;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/auth/login', credentials);

    return persistSession(data);
  },

  async register(credentials: RegisterCredentials): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>(
      '/auth/register',
      credentials
    );

    return persistSession(data);
  },

  async me(): Promise<AuthUser> {
    const { data } = await api.get<{ user: AuthUser }>('/auth/me');

    return data.user;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch {
      // a sessão local deve encerrar mesmo se o servidor falhar
    }

    localStorage.removeItem(TOKEN_KEY);
  },

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
};
