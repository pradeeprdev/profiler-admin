'use client';

import { useEffect, useState } from 'react';
import { AdminAuthGuard } from '../components/AdminAuthGuard';
import { AdminShell } from '../components/AdminShell';
import { adminFetch } from '../lib/admin-api';
import {
  AdminDashboardMetrics,
  AdminPermission,
  PermissionAction,
  PermissionModule,
} from '../shared/types';

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<AdminDashboardMetrics>('/admin/dashboard')
      .then(setMetrics)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load metrics'),
      );
  }, []);

  return (
    <AdminAuthGuard
      requiredPermission={AdminPermission.DASHBOARD_READ}
      requiredModule={PermissionModule.DASHBOARD}
      requiredAction={PermissionAction.READ}
    >
      {(admin) => (
        <AdminShell admin={admin}>
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-semibold tracking-tight">
                Platform Dashboard
              </h1>
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                Real-time user growth, engagement, and administrative audit activity.
              </p>
            </div>

            {error ? (
              <div className="rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Registered Users
                </p>
                <p className="mt-1.5 text-2xl font-semibold">
                  {metrics ? metrics.totalRegisteredUsers : '—'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {metrics
                    ? `+${metrics.growth.weekly} (7d) / +${metrics.growth.monthly} (30d)`
                    : 'Loading...'}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Active Users
                </p>
                <p className="mt-1.5 text-2xl font-semibold">
                  {metrics ? metrics.activeUsers : '—'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {metrics
                    ? `${metrics.newRegistrationsToday} joined today`
                    : 'Loading...'}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Resumes &amp; Exports
                </p>
                <p className="mt-1.5 text-2xl font-semibold">
                  {metrics
                    ? `${metrics.totalResumesCreated} / ${metrics.totalResumesDownloaded}`
                    : '—'}
                </p>
                <p className="mt-1 text-xs text-slate-500">Created / Downloaded</p>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Posts &amp; Connections
                </p>
                <p className="mt-1.5 text-2xl font-semibold">
                  {metrics
                    ? `${metrics.totalPosts} / ${metrics.engagementMetrics.totalConnections}`
                    : '—'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Public posts / Accepted connections
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
              <h2 className="text-sm font-semibold">
                Recent Administrative Activity
              </h2>
              {!metrics ? (
                <p className="mt-3 text-xs text-slate-500">Loading audit logs...</p>
              ) : metrics.recentAdminActivity.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  No audit events recorded yet.
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 dark:border-zinc-800 text-slate-500">
                      <tr>
                        <th className="py-2 pr-4 font-medium">Action</th>
                        <th className="py-2 pr-4 font-medium">Actor Role</th>
                        <th className="py-2 pr-4 font-medium">Target</th>
                        <th className="py-2 pr-4 font-medium">Reason</th>
                        <th className="py-2 font-medium">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                      {metrics.recentAdminActivity.map((ev) => (
                        <tr key={ev.id}>
                          <td className="py-2 pr-4 font-mono">{ev.action}</td>
                          <td className="py-2 pr-4">{ev.actorRole}</td>
                          <td className="py-2 pr-4">{ev.targetType}</td>
                          <td className="py-2 pr-4 text-slate-500">
                            {ev.reason || '—'}
                          </td>
                          <td className="py-2 text-slate-500">
                            {new Date(ev.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
