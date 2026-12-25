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
const VERIFIED_AT_KEY = 'profiler_admin_verified_at';
let refreshInFlight: Promise<AuthResponse | null> | null = null;

function createCorrelationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `adm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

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

export function markAdminVerified(): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(VERIFIED_AT_KEY, String(Date.now()));
}

export function isAdminRecentlyVerified(maxAgeMs = 60_000): boolean {
  if (typeof window === 'undefined') return false;
  const raw = window.sessionStorage.getItem(VERIFIED_AT_KEY);
  if (!raw) return false;
  const ts = Number(raw);
  return Number.isFinite(ts) && Date.now() - ts < maxAgeMs;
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
  markAdminVerified();
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.sessionStorage.removeItem(VERIFIED_AT_KEY);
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

async function refreshAdminSingleFlight(
  apiBase: string,
  refreshToken: string,
): Promise<AuthResponse | null> {
  if (refreshInFlight) {
    return refreshInFlight;
  }
  refreshInFlight = (async () => {
    try {
      const refreshRes = await fetch(`${apiBase}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-correlation-id': createCorrelationId(),
        },
        body: JSON.stringify({ refreshToken }),
      });
      if (!refreshRes.ok) {
        return null;
      }
      const nextSession = (await refreshRes.json()) as AuthResponse;
      setAdminSession(nextSession);
      return nextSession;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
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
  headers.set('x-correlation-id', createCorrelationId());

  const apiBase = getApiBase();
  let res = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && session?.tokens.refreshToken && !path.startsWith('/auth/')) {
    const nextSession = await refreshAdminSingleFlight(
      apiBase,
      session.tokens.refreshToken,
    );
    if (nextSession) {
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
