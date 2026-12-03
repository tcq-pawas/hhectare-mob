import { client, saveSession } from './client';
import { UserRole } from '../../types';

export interface AuthCredentials {
  identifier?: string;
  email?: string;
  phone?: string;
  password: string;
  name?: string;
  role?: 'Buyer' | 'Seller';
}
export interface AuthSession {
  access: string;
  refresh: string;
  user: {
    id: number;
    email: string;
    name: string;
    role: UserRole;
    phone?: string;
  };
}

export async function register(
  credentials: AuthCredentials,
  rememberMe = true,
): Promise<AuthSession> {
  const { data } = await client.post<AuthSession>(
    '/auth/register/',
    credentials,
  );
  await saveSession(data, rememberMe);
  return data;
}

export async function login(
  credentials: AuthCredentials,
  rememberMe = true,
): Promise<AuthSession> {
  const { data } = await client.post<AuthSession>('/auth/login/', {
    identifier: credentials.identifier ?? credentials.email,
    password: credentials.password,
  });
  await saveSession(data, rememberMe);
  return data;
}
