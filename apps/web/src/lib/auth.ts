import { apiRequest } from './api-client';

export type UserRole = 'SUPER_ADMIN' | 'BLOGGER';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface LoginResponse {
  data: {
    accessToken: string;
    expiresIn: string;
    user: AuthUser;
  };
}

const TOKEN_KEY = 'autoblog_token';
const USER_KEY = 'autoblog_user';

export function editorialDraftId(value: string | null): string | undefined {
  if (value && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    return value.toLowerCase();
  }
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const response = await apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  });

  storeSession(response.data.accessToken, response.data.user);
  return response.data.user;
}

export async function logout(): Promise<void> {
  const token = getToken();
  if (token) {
    await apiRequest('/auth/logout', { method: 'POST', token }).catch(() => undefined);
  }
  clearSession();
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function storeSession(token: string, user: AuthUser): void {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

/** Verifies the stored token is still accepted by the API. */
export async function fetchProfile(): Promise<AuthUser> {
  const response = await apiRequest<{ data: AuthUser }>('/auth/me', { token: getToken() });
  return response.data;
}
