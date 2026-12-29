import axios, { InternalAxiosRequestConfig } from 'axios';
import * as Keychain from 'react-native-keychain';
import { API_BASE } from '../../constants/config';

export const client = axios.create({ baseURL: API_BASE, timeout: 12000 });

export interface SessionTokens {
  access: string;
  refresh: string;
}

const options = { service: 'in.hhectare.mobile' };
let session: SessionTokens | null = null;
let remembered = false;
let refreshing: Promise<void> | undefined;
let onExpired: (() => void) | undefined;

export function watchSessionExpiry(listener: () => void) {
  onExpired = listener;
  return () => {
    if (onExpired === listener) onExpired = undefined;
  };
}

function activate(tokens: SessionTokens, persist: boolean) {
  session = tokens;
  remembered = persist;
  client.defaults.headers.common.Authorization = 'Bearer ' + tokens.access;
}

export async function saveSession(
  { access, refresh }: SessionTokens,
  rememberMe = true,
) {
  const tokens = { access, refresh };
  if (rememberMe) {
    await Keychain.setGenericPassword(
      'hhectare-session',
      JSON.stringify(tokens),
      options,
    );
  } else {
    await Keychain.resetGenericPassword(options);
  }
  generation++;
  refreshing = undefined;
  activate(tokens, rememberMe);
}

export async function restoreSession(): Promise<SessionTokens | null> {
  const stored = await Keychain.getGenericPassword(options);
  if (!stored) return null;
  try {
    const tokens = JSON.parse(stored.password) as SessionTokens;
    if (!tokens.access || !tokens.refresh) throw new Error('Invalid session');
    activate(tokens, true);
    return tokens;
  } catch {
    await clearSession();
    return null;
  }
}

export async function clearSession() {
  generation++;
  session = null;
  refreshing = undefined;
  delete client.defaults.headers.common.Authorization;
  await Keychain.resetGenericPassword(options);
}

async function refreshSession(previous: SessionTokens) {
  try {
    const { data } = await client.post<{ access: string; refresh?: string }>(
      '/auth/refresh/',
      {
        refresh: previous.refresh,
      },
    );
    if (session !== previous) return;
    const next = {
      access: data.access,
      refresh: data.refresh ?? previous.refresh,
    };
    if (remembered) {
      await Keychain.setGenericPassword(
        'hhectare-session',
        JSON.stringify(next),
        options,
      );
    }
    if (session === previous) activate(next, remembered);
  } catch (error) {
    if (
      session === previous &&
      axios.isAxiosError(error) &&
      [400, 401, 403].includes(error.response?.status ?? 0)
    ) {
      onExpired?.();
      await clearSession();
    }
    throw error;
  }
}

type RetriableRequest = InternalAxiosRequestConfig & {
  _hhectareRetried?: boolean;
  _sessionId?: number;
};

let generation = 0;
client.interceptors.request.use((request: RetriableRequest) => {
  request._sessionId = generation;
  return request;
});

client.interceptors.response.use(
  response => response,
  async error => {
    const request = error.config as RetriableRequest | undefined;
    if (
      error.response?.status !== 401 ||
      !request ||
      !session ||
      request._sessionId !== generation ||
      request._hhectareRetried ||
      /\/auth\/(?!me\/)/.test(request.url ?? '')
    )
      throw error;

    request._hhectareRetried = true;
    // Concurrent requests share a single refresh, including memory-only sessions.
    if (request.headers.Authorization === 'Bearer ' + session.access) {
      const pending = (refreshing ??= refreshSession(session));
      try {
        await pending;
      } finally {
        if (refreshing === pending) refreshing = undefined;
      }
    }
    if (!session || request._sessionId !== generation) throw error;
    request.headers.Authorization = 'Bearer ' + session.access;
    return client(request);
  },
);
