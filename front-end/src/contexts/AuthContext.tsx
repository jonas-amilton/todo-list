import {
  useState,
  useCallback,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import { authService } from '../services/authService';
import { AuthContext } from './authContextInstance';
import type {
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
} from '../types/auth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(authService.getToken())
  );

  useEffect(() => {
    if (!authService.getToken()) return;

    let active = true;

    authService
      .me()
      .then((loadedUser) => {
        if (active) setUser(loadedUser);
      })
      .catch(() => {
        if (active && !authService.getToken()) setIsAuthenticated(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await authService.login(credentials);

    setUser(response.user);
    setIsAuthenticated(true);
  }, []);

  const register = useCallback(async (credentials: RegisterCredentials) => {
    const response = await authService.register(credentials);

    setUser(response.user);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();

    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated, login, register, logout }),
    [user, isAuthenticated, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}