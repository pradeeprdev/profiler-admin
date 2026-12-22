'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState } from 'react';
import {
  adminFetch,
  clearAdminSession,
  hasAdminPermission,
} from '../lib/admin-api';
import {
  AdminPermission,
  AuthenticatedUser,
  PermissionAction,
  PermissionModule,
  Role,
} from '../shared/types';
import { cn } from '../shared/ui';
import { ThemeMode, useTheme } from './ThemeProvider';

interface AdminNavConfig {
  href: string;
  label: string;
  permission?: AdminPermission;
  module?: PermissionModule;
  action?: PermissionAction;
  superAdminOnly?: boolean;
}

const ADMIN_NAV: AdminNavConfig[] = [
  {
    href: '/',
    label: 'Dashboard',
    permission: AdminPermission.DASHBOARD_READ,
    module: PermissionModule.DASHBOARD,
    action: PermissionAction.READ,
  },
  {
    href: '/users',
    label: 'Users & Invitations',
    permission: AdminPermission.USERS_READ,
    module: PermissionModule.USERS,
    action: PermissionAction.READ,
  },
  {
    href: '/roles',
    label: 'Roles & Permissions',
    permission: AdminPermission.ROLES_READ,
    module: PermissionModule.ROLES,
    action: PermissionAction.READ,
  },
  {
    href: '/templates',
    label: 'Portfolio Templates',
    permission: AdminPermission.PORTFOLIO_TEMPLATES_READ,
    module: PermissionModule.PORTFOLIO_TEMPLATES,
    action: PermissionAction.READ,
  },
  {
    href: '/resumes',
    label: 'Resume Analytics',
    permission: AdminPermission.RESUMES_ANALYTICS_READ,
  },
  {
    href: '/social',
    label: 'Social Management',
    permission: AdminPermission.SOCIAL_READ,
  },
  {
    href: '/analytics',
    label: 'Platform Analytics',
    permission: AdminPermission.ANALYTICS_READ,
    module: PermissionModule.ANALYTICS,
    action: PermissionAction.READ,
  },
  {
    href: '/admins',
    label: 'Admin Management',
    permission: AdminPermission.ADMINS_MANAGE,
    superAdminOnly: true,
  },
  {
    href: '/settings',
    label: 'Platform Settings',
    permission: AdminPermission.SETTINGS_READ,
    module: PermissionModule.SETTINGS,
    action: PermissionAction.READ,
  },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: AuthenticatedUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = ADMIN_NAV.filter((item) => {
    if (item.superAdminOnly && admin.role !== Role.SUPER_ADMIN) return false;
    return hasAdminPermission(
      admin,
      item.permission,
      item.module,
      item.action,
    );
  });

  async function handleLogout() {
    await adminFetch('/auth/logout', { method: 'POST', body: '{}' }).catch(
      () => undefined,
    );
    clearAdminSession();
    router.replace('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100 flex flex-col md:flex-row">
      <aside className="md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-950 text-slate-100 px-3 py-4 flex flex-col gap-5">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight">
              Profiler Admin
            </span>
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300 border border-amber-500/30">
              Private
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden rounded border border-slate-700 px-2 py-1 text-xs"
          >
            Menu
          </button>
        </div>

        <nav
          className={cn(
            'flex-col gap-0.5',
            mobileOpen ? 'flex' : 'hidden md:flex',
          )}
        >
          {visibleNav.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div
          className={cn(
            'mt-auto px-2 pt-4 border-t border-slate-800',
            mobileOpen ? 'block' : 'hidden md:block',
          )}
        >
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Theme
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-slate-900 p-1">
            {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTheme(mode)}
                className={cn(
                  'rounded px-1.5 py-1 text-[11px] font-medium capitalize',
                  theme === mode
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-white',
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 px-4 sm:px-6 flex items-center justify-between gap-2">
          <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-zinc-400 truncate">
            Platform Governance Console
          </span>
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <span className="text-xs font-medium truncate max-w-[120px] sm:max-w-none">
              {admin.fullName}
            </span>
            <span className="hidden sm:inline-block rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
              {admin.customRoleName || admin.role}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-slate-200 dark:border-zinc-700 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:hover:bg-zinc-800 shrink-0"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
