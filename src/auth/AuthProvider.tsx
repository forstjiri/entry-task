import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {authApi, type Credentials, type User} from '../api/auth';
import {ApiError} from '../api/client';

export type AuthState =
  | {status: 'loading'}
  | {status: 'anonymous'}
  | {status: 'authenticated'; user: User}
  | {status: 'error'};

type AuthContextValue = {
  state: AuthState;
  login: (credentials: Credentials) => Promise<void>;
  register: (credentials: Credentials) => Promise<void>;
  logout: () => Promise<void>;
  /** Called when an API request reports that the session is gone (401). */
  expireSession: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: ReactNode}) {
  const [state, setState] = useState<AuthState>({status: 'loading'});

  useEffect(() => {
    const controller = new AbortController();
    void authApi
      .me()
      .then(
        (user) => ({status: 'authenticated', user}) as const,
        (error: unknown) =>
          error instanceof ApiError && error.status === 401
            ? ({status: 'anonymous'} as const)
            : ({status: 'error'} as const),
      )
      .then((next) => {
        if (!controller.signal.aborted) {
          setState(next);
        }
      });
    return () => controller.abort();
  }, []);

  const login = useCallback(async (credentials: Credentials) => {
    setState({status: 'authenticated', user: await authApi.login(credentials)});
  }, []);
  const register = useCallback(async (credentials: Credentials) => {
    setState({status: 'authenticated', user: await authApi.register(credentials)});
  }, []);
  const logout = useCallback(async () => {
    await authApi.logout();
    setState({status: 'anonymous'});
  }, []);
  const expireSession = useCallback(() => setState({status: 'anonymous'}), []);
  const value = useMemo(
    () => ({state, login, register, logout, expireSession}),
    [state, login, register, logout, expireSession],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
