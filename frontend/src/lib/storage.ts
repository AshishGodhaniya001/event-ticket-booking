import type { User } from '../types';

const TOKEN_KEY = 'eventide.token';
const USER_KEY = 'eventide.user';

const safeGet = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const getToken = (): string | null => safeGet(TOKEN_KEY);

export const getStoredUser = (): User | null => {
  const raw = safeGet(USER_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as User;
    if (!parsed || typeof parsed.email !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
};

export const setSession = (token: string, user: User): void => {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* Storage can be unavailable in private browsing; the in-memory session still works. */
  }
};

export const clearSession = (): void => {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  } catch {
    /* Ignore storage failures. */
  }
};
