import {
  AdminPermission,
  AppScope,
  AuthResponse,
  AuthenticatedUser,
  isAdminRole,
  PermissionAction,
  PermissionModule,
  Role,
} from '../shared/types';

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

function getApiBase(): string {
  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    RAW_API_BASE.startsWith('http://')
  ) {
    return '/api/proxy';
  }
  return RAW_API_BASE;
}
const STORAGE_KEY = 'profiler_admin_session';

export function getAdminSession(): AuthResponse | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AuthResponse;
    const allowed =
      parsed.user &&
      (isAdminRole(parsed.user.role) || parsed.user.isAdminConsoleAllowed) &&
      parsed.user.appScope === AppScope.ADMIN;
    if (!allowed) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setAdminSession(session: AuthResponse): void {
  if (typeof window === 'undefined') return;
  const allowed =
    (isAdminRole(session.user.role) || session.user.isAdminConsoleAllowed) &&
    session.user.appScope === AppScope.ADMIN;
  if (!allowed) {
    throw new Error('Only authorized administrative sessions are permitted');
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function hasAdminPermission(
  user: AuthenticatedUser,
  permission?: AdminPermission,
  module?: PermissionModule,
  action?: PermissionAction,
): boolean {
  if (user.role === Role.SUPER_ADMIN) return true;
  if (permission && user.permissions.includes(permission)) return true;
  if (
    module &&
    action &&
    user.modulePermissions.some(
      (mp) => mp.module === module && mp.action === action,
    )
  ) {
    return true;
  }
  return !permission && !module;
}

export async function adminFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const session = getAdminSession();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.tokens.accessToken) {
    headers.set('Authorization', `Bearer ${session.tokens.accessToken}`);
  }

  const apiBase = getApiBase();
  let res = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && session?.tokens.refreshToken && !path.startsWith('/auth/')) {
    const refreshRes = await fetch(`${apiBase}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: session.tokens.refreshToken }),
    });
    if (refreshRes.ok) {
      const nextSession = (await refreshRes.json()) as AuthResponse;
      setAdminSession(nextSession);
      headers.set('Authorization', `Bearer ${nextSession.tokens.accessToken}`);
      res = await fetch(`${apiBase}${path}`, { ...options, headers });
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Admin request failed',
    );
  }

  return res.json() as Promise<T>;
}
