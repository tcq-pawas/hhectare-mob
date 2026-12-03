import axios from 'axios';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AuthSession, login, register } from '../services/api/auth';
import { clearSession, restoreSession } from '../services/api/client';
import { currentUser } from '../services/api/marketplace';
import { UserRole } from '../types';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  continueWithCredentials: (
    identifier: string,
    password: string,
    rememberMe: boolean,
    newAccountRole: UserRole,
    fullName: string,
  ) => Promise<AuthSession>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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

  const continueWithCredentials = useCallback(
    async (
      identifierValue: string,
      password: string,
      rememberMe: boolean,
      newAccountRole: UserRole,
      fullName: string,
    ) => {
      const identifier = identifierValue.trim();
      try {
        const session = await login({ identifier, password }, rememberMe);
        setUser(session.user);
        return session;
      } catch (error) {
        if (!axios.isAxiosError(error) || error.response?.status !== 401) {
          throw error;
        }

        const isEmail = identifier.includes('@');
        const displayName = fullName.trim() || (isEmail
          ? identifier
              .split('@')[0]
              .replace(/[._-]+/g, ' ')
              .replace(/\b\w/g, character => character.toUpperCase())
          : 'Hhectare Buyer');
        const session = await register(
          {
            ...(isEmail
              ? { email: identifier.toLowerCase() }
              : { phone: identifier }),
            name: displayName,
            password,
            role: newAccountRole,
          },
          rememberMe,
        );
        setUser(session.user);
        return session;
      }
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
      continueWithCredentials,
      signOut,
    }),
    [user, isLoading, continueWithCredentials, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
