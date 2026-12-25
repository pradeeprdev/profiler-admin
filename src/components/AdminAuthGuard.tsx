'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import {
  adminFetch,
  clearAdminSession,
  getAdminSession,
  hasAdminPermission,
  isAdminRecentlyVerified,
  markAdminVerified,
} from '../lib/admin-api';
import {
  AdminPermission,
  AppScope,
  AuthenticatedUser,
  isAdminRole,
  PermissionAction,
  PermissionModule,
  Role,
} from '../shared/types';
import { Card, PageLoader } from '../shared/ui';

export function AdminAuthGuard({
  requiredPermission,
  requiredModule,
  requiredAction,
  requireSuperAdmin = false,
  children,
}: {
  requiredPermission?: AdminPermission;
  requiredModule?: PermissionModule;
  requiredAction?: PermissionAction;
  requireSuperAdmin?: boolean;
  children: (admin: AuthenticatedUser) => React.ReactNode;
}) {
  const router = useRouter();
  const [admin, setAdmin] = useState<AuthenticatedUser | null>(null);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    const session = getAdminSession();
    if (
      !session ||
      (!isAdminRole(session.user.role) &&
        !session.user.isAdminConsoleAllowed) ||
      session.user.appScope !== AppScope.ADMIN
    ) {
      clearAdminSession();
      router.replace('/login');
      return;
    }

    const evaluate = (u: AuthenticatedUser) => {
      if (requireSuperAdmin && u.role !== Role.SUPER_ADMIN) {
        setForbidden(true);
      } else if (
        !hasAdminPermission(u, requiredPermission, requiredModule, requiredAction)
      ) {
        setForbidden(true);
      } else {
        setForbidden(false);
      }
      setAdmin(u);
    };

    evaluate(session.user);
    if (!isAdminRecentlyVerified(60_000)) {
      adminFetch<{ user: AuthenticatedUser }>('/auth/me')
        .then((res) => {
          markAdminVerified();
          evaluate(res.user);
        })
        .catch(() => {
          clearAdminSession();
          router.replace('/login');
        });
    }
  }, [
    router,
    requiredPermission,
    requiredModule,
    requiredAction,
    requireSuperAdmin,
  ]);

  if (!admin) {
    return <PageLoader label="Verifying administrator clearance..." darkOnly />;
  }

  if (forbidden) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 px-4">
        <Card className="max-w-md text-center dark:bg-zinc-900 dark:border-zinc-800">
          <h1 className="text-lg font-bold text-rose-600">Access Restricted</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">
            Your administrator account does not have permission to access this module.
          </p>
        </Card>
      </div>
    );
  }

  return <>{children(admin)}</>;
}
