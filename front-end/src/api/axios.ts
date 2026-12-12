import axios, { type InternalAxiosRequestConfig } from 'axios';

export const TOKEN_KEY = '@TodoApp:token';

const baseURL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const authRoutesWithoutRefresh = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
];

let refreshPromise: Promise<string> | null = null;

function redirectToLogin(): void {
  localStorage.removeItem(TOKEN_KEY);

  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

async function refreshAccessToken(): Promise<string> {
  const token = localStorage.getItem(TOKEN_KEY);

  if (!token) throw new Error('Sessão expirada.');

  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ access_token: string }>(`${baseURL}/auth/refresh`, null, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })
      .then(({ data }) => {
        if (!data.access_token) {
          throw new Error('Resposta de refresh sem token.');
        }

        localStorage.setItem(TOKEN_KEY, data.access_token);

        return data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const config = error.config as RetryableRequestConfig | undefined;
    const isAuthRoute = authRoutesWithoutRefresh.some((route) =>
      config?.url?.includes(route)
    );

    if (status === 401 && config && !config._retry && !isAuthRoute) {
      config._retry = true;

      try {
        const token = await refreshAccessToken();

        config.headers.Authorization = `Bearer ${token}`;

        return api(config);
      } catch {
        redirectToLogin();

        return Promise.reject(error);
      }
    }

    if (status === 401 && !isAuthRoute) {
      redirectToLogin();
    }

    return Promise.reject(error);
  }
);
