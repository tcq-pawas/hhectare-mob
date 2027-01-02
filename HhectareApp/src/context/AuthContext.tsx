import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AuthSession,
  AuthUser,
  updateProfile,
  ProfilePhoto,
} from '../services/api/auth';
import {
  clearSession,
  restoreSession,
  watchSessionExpiry,
} from '../services/api/client';
import { currentUser } from '../services/api/marketplace';

export type { AuthUser };

interface AuthContextValue {
  saveProfile: (name: string, photo?: ProfilePhoto | null) => Promise<void>;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  applySession: (session: AuthSession) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => watchSessionExpiry(() => setUser(null)), []);

  useEffect(() => {
    let mounted = true;
    restoreSession()
      .then(async session => {
        if (!session) return;
        const current = await currentUser();
        if (mounted) setUser(current);
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const applySession = useCallback((session: AuthSession) => {
    setUser(session.user);
  }, []);

  const saveProfile = useCallback(
    async (name: string, photo?: ProfilePhoto | null) => {
      const updated = await updateProfile(name, photo);
      setUser(current => (current?.id === updated.id ? updated : current));
    },
    [],
  );
  const signOut = useCallback(async () => {
    await clearSession();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      saveProfile,
      applySession,
      signOut,
    }),
    [user, isLoading, applySession, saveProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
