import axios, { InternalAxiosRequestConfig } from 'axios';
import * as Keychain from 'react-native-keychain';
import { API_BASE } from '../../constants/config';

export const client = axios.create({ baseURL: API_BASE, timeout: 12000 });

export interface SessionTokens {
  access: string;
  refresh: string;
}

export async function saveSession(tokens: SessionTokens, rememberMe = true) {
  if (rememberMe) {
    await Keychain.setGenericPassword(
      'hhectare-session',
      JSON.stringify(tokens),
      { service: 'in.hhectare.mobile' },
    );
  } else {
    await Keychain.resetGenericPassword({ service: 'in.hhectare.mobile' });
  }
  client.defaults.headers.common.Authorization = `Bearer ${tokens.access}`;
}

export async function restoreSession(): Promise<SessionTokens | null> {
  const stored = await Keychain.getGenericPassword({
    service: 'in.hhectare.mobile',
  });
  if (!stored) return null;
  try {
    const tokens = JSON.parse(stored.password) as SessionTokens;
    client.defaults.headers.common.Authorization = `Bearer ${tokens.access}`;
    return tokens;
  } catch {
    await clearSession();
    return null;
  }
}

export async function clearSession() {
  await Keychain.resetGenericPassword({ service: 'in.hhectare.mobile' });
  delete client.defaults.headers.common.Authorization;
}

type RetriableRequest = InternalAxiosRequestConfig & {
  _hhectareRetried?: boolean;
};

client.interceptors.response.use(
  response => response,
  async error => {
    const request = error.config as RetriableRequest | undefined;
    const url = request?.url ?? '';
    if (
      error.response?.status !== 401 ||
      !request ||
      request._hhectareRetried ||
      /\/auth\/(login|register|refresh)\//.test(url)
    ) {
      return Promise.reject(error);
    }

    request._hhectareRetried = true;
    const stored = await Keychain.getGenericPassword({
      service: 'in.hhectare.mobile',
    });
    if (!stored) return Promise.reject(error);
    try {
      const tokens = JSON.parse(stored.password) as SessionTokens;
      const refreshed = await client.post<{ access: string; refresh?: string }>(
        '/auth/refresh/',
        { refresh: tokens.refresh },
      );
      const nextTokens = {
        access: refreshed.data.access,
        refresh: refreshed.data.refresh ?? tokens.refresh,
      };
      await saveSession(nextTokens);
      request.headers.Authorization = `Bearer ${nextTokens.access}`;
      return client(request);
    } catch (refreshError) {
      await clearSession();
      return Promise.reject(refreshError);
    }
  },
);
