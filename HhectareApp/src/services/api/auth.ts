import axios from 'axios';
import { client, saveSession } from './client';
import { UserRole } from '../../types';

export interface AuthUser {
  profile_photo?: string;
  id: number;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  is_verified?: boolean;
  agency_name?: string;
  rera_number?: string;
}

export interface AuthSession {
  access: string;
  refresh: string;
  user: AuthUser;
}

export interface CheckIdentifierResponse {
  exists: boolean;
  verified: boolean;
}

export type ProfilePhoto = { uri: string; name: string; type: string };
export interface RegisterPayload {
  profile_photo?: ProfilePhoto;
  terms_accepted: boolean;
  name: string;
  identifier: string;
  email?: string;
  phone?: string;
  password: string;
  password2: string;
  role: UserRole;
  agency_name?: string;
  rera_number?: string;
}

export interface OtpDispatchResponse {
  message: string;
  identifier: string;
  channel: 'email' | 'sms';
  requires_verification?: boolean;
}

export type OtpPurpose = 'register' | 'reset';

export interface VerifyOtpResetResponse {
  verified: boolean;
  identifier: string;
  reset_token: string;
}

export function getAuthErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error
      ? error.message
      : 'Something went wrong. Please try again.';
  }
  if (!error.response) {
    return 'Could not reach the server. Make sure the backend is running.';
  }

  if (error.response.status === 401) {
    return 'Email/mobile number or password is incorrect.';
  }
  if (error.response.status >= 500 && typeof error.response.data === 'string') {
    return 'The server is unavailable. Please try again later.';
  }
  const data = error.response.data as
    | Record<string, unknown>
    | string
    | undefined;
  if (typeof data === 'string' && data.trim()) {
    return data;
  }
  if (data && typeof data === 'object') {
    if (data.code === 'unverified' && typeof data.detail === 'string') {
      return data.detail;
    }
    const orderedKeys = [
      'detail',
      'identifier',
      'email',
      'phone',
      'name',
      'code',
      'password',
      'password2',
      'new_password',
      'new_password2',
      'non_field_errors',
    ];
    for (const key of orderedKeys) {
      const value = data[key];
      if (typeof value === 'string' && value.trim()) return value;
      if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
    }
    for (const value of Object.values(data)) {
      if (typeof value === 'string' && value.trim()) return value;
      if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
    }
  }
  if (error.response.status === 429) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return 'The server could not complete your request. Please try again.';
}

export async function checkIdentifier(
  identifier: string,
): Promise<CheckIdentifierResponse> {
  const { data } = await client.post<CheckIdentifierResponse>(
    '/auth/check-identifier/',
    { identifier },
  );
  return data;
}

export async function login(
  credentials: { identifier: string; password: string },
  rememberMe = true,
): Promise<AuthSession> {
  const { data } = await client.post<AuthSession>('/auth/login/', credentials);
  await saveSession(data, rememberMe);
  return data;
}

export async function register(
  payload: RegisterPayload,
): Promise<OtpDispatchResponse> {
  const { profile_photo: photo, ...fields } = payload;
  if (photo) {
    const form = new FormData();
    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined) form.append(key, String(value));
    });
    form.append('profile_photo', photo);
    const { data } = await client.post<OtpDispatchResponse>(
      '/auth/register/',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 },
    );
    return data;
  }
  const { data } = await client.post<OtpDispatchResponse>(
    '/auth/register/',
    fields,
  );
  return data;
}

export async function verifyOtp(
  payload: { identifier: string; code: string; purpose: OtpPurpose },
  rememberMe = true,
): Promise<AuthSession | VerifyOtpResetResponse> {
  const { data } = await client.post<AuthSession | VerifyOtpResetResponse>(
    '/auth/verify-otp/',
    payload,
  );
  if ('access' in data && data.access) {
    await saveSession(data, rememberMe);
  }
  return data;
}

export async function resendOtp(payload: {
  identifier: string;
  purpose: OtpPurpose;
}): Promise<OtpDispatchResponse> {
  const { data } = await client.post<OtpDispatchResponse>(
    '/auth/resend-otp/',
    payload,
  );
  return data;
}

export async function forgotPassword(
  identifier: string,
): Promise<OtpDispatchResponse> {
  const { data } = await client.post<OtpDispatchResponse>(
    '/auth/forgot-password/',
    { identifier },
  );
  return data;
}

export async function resetPassword(payload: {
  identifier: string;
  reset_token: string;
  new_password: string;
  new_password2: string;
}): Promise<{ message: string }> {
  const { data } = await client.post<{ message: string }>(
    '/auth/reset-password/',
    payload,
  );
  return data;
}

export async function updateProfile(name: string, photo?: ProfilePhoto | null) {
  if (photo) {
    const body = new FormData();
    body.append('name', name);
    body.append('profile_photo', photo);
    return (
      await client.patch<AuthUser>('/auth/me/', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      })
    ).data;
  }
  return (
    await client.patch<AuthUser>('/auth/me/', {
      name,
      remove_photo: photo === null,
    })
  ).data;
}
