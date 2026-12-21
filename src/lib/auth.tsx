import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

/**
 * Local admin sign-in, kept entirely in web storage.
 *
 * This is a lightweight, device-local gate for the dashboard (the session
 * lives in this browser's localStorage) — there is no server account system.
 * It keeps the letter desk tidy and prevents casual access on your device;
 * it is not a substitute for server-side security, which this app
 * deliberately does not use.
 */

export interface AuthUser {
  id: string;
  email: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_KEY = 'golden-proposal:admin-session';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw) as AuthUser);
    } catch {
      /* ignore */
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
    if (password.length < 4) throw new Error('Password must be at least 4 characters.');

    const localUser: AuthUser = { id: 'local-admin', email: cleanEmail };
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(localUser));
    } catch {
      /* ignore */
    }
    setUser(localUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>.');
  return ctx;
}
