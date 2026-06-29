import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  getUsuario as getStoredUsuario,
  getToken,
  login as loginRequest,
  logout as logoutRequest,
} from '@/services/auth';
import { setUnauthorizedHandler } from '@/services/api';
import type { LoginCredentials, Usuario } from '@/types';

type AuthContextValue = {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [usuario, setUsuarioState] = useState<Usuario | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const [storedUsuario, token] = await Promise.all([getStoredUsuario(), getToken()]);
    setUsuarioState(token ? storedUsuario : null);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const [storedUsuario, token] = await Promise.all([getStoredUsuario(), getToken()]);
        if (mounted) {
          setUsuarioState(token ? storedUsuario : null);
        }
      } catch {
        if (mounted) {
          setUsuarioState(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    bootstrap();

    setUnauthorizedHandler(() => {
      if (mounted) setUsuarioState(null);
    });

    return () => {
      mounted = false;
      setUnauthorizedHandler(null);
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginRequest(credentials);
    setUsuarioState(response.usuario);
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    setUsuarioState(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      usuario,
      isAuthenticated: !!usuario,
      isAdmin: usuario?.role === 'ADMIN',
      isLoading,
      login,
      logout,
      refreshSession,
    }),
    [usuario, isLoading, login, logout, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }

  return context;
}
