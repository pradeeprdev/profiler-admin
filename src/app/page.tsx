'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { AdminAuthGuard } from '../components/AdminAuthGuard';
import { AdminShell } from '../components/AdminShell';
import { adminFetch, hasAdminPermission } from '../lib/admin-api';
import {
  AdminDashboardMetrics,
  AdminPermission,
  AuthenticatedUser,
  PermissionAction,
  PermissionModule,
  PortfolioTemplateDto,
  ReportStatus,
  ResumeAnalyticsOverview,
  Role,
  TemplateStatus,
} from '../shared/types';
import { Skeleton, Spinner, TableSkeleton } from '../shared/ui';

interface ReportItem {
  id: string;
  status: ReportStatus;
}

function AdminDashboardContent({ admin }: { admin: AuthenticatedUser }) {
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [portfolioTemplates, setPortfolioTemplates] = useState<
    PortfolioTemplateDto[]
  >([]);
  const [resumeAnalytics, setResumeAnalytics] =
    useState<ResumeAnalyticsOverview | null>(null);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [auditFilter, setAuditFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canReadTemplates = hasAdminPermission(
    admin,
    AdminPermission.PORTFOLIO_TEMPLATES_READ,
    PermissionModule.PORTFOLIO_TEMPLATES,
    PermissionAction.READ,
  );
  const canReadResumes = hasAdminPermission(
    admin,
    AdminPermission.RESUMES_ANALYTICS_READ,
  );
  const canReadSocial = hasAdminPermission(admin, AdminPermission.SOCIAL_READ);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dash, tpls, resStats, repList] = await Promise.all([
        adminFetch<AdminDashboardMetrics>('/admin/dashboard'),
        canReadTemplates
          ? adminFetch<PortfolioTemplateDto[]>(
              '/admin/portfolio-templates',
            ).catch(() => [])
          : Promise.resolve([]),
        canReadResumes
          ? adminFetch<ResumeAnalyticsOverview>(
              '/admin/resumes/analytics',
            ).catch(() => null)
          : Promise.resolve(null),
        canReadSocial
          ? adminFetch<ReportItem[]>('/admin/social/reports').catch(() => [])
          : Promise.resolve([]),
      ]);
      setMetrics(dash);
      setPortfolioTemplates(tpls);
      setResumeAnalytics(resStats);
      setReports(repList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load metrics');
    } finally {
      setLoading(false);
    }
  }, [canReadResumes, canReadSocial, canReadTemplates]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const activePct =
    metrics && metrics.totalRegisteredUsers > 0
      ? Math.round((metrics.activeUsers / metrics.totalRegisteredUsers) * 100)
      : 0;

  const maxGrowth = Math.max(
    metrics?.growth.monthly || 1,
    metrics?.growth.weekly || 1,
    metrics?.growth.daily || 1,
    1,
  );

  const engagementTotal = metrics
    ? metrics.engagementMetrics.totalLikes +
      metrics.engagementMetrics.totalComments +
      metrics.engagementMetrics.totalShares +
      metrics.engagementMetrics.totalConnections
    : 0;

  const publishedTplCount = portfolioTemplates.filter(
    (t) => t.status === TemplateStatus.PUBLISHED,
  ).length;
  const featuredTplCount = portfolioTemplates.filter((t) => t.isFeatured).length;
  const totalPortfolioUses = portfolioTemplates.reduce(
    (sum, t) => sum + (t.usageCount || 0),
    0,
  );

  const pendingReports = reports.filter(
    (r) => r.status === ReportStatus.PENDING,
  ).length;

  const filteredAudit = (metrics?.recentAdminActivity || []).filter((ev) => {
    if (!auditFilter.trim()) return true;
    const q = auditFilter.trim().toLowerCase();
    return (
      ev.action.toLowerCase().includes(q) ||
      ev.targetType.toLowerCase().includes(q) ||
      (ev.reason || '').toLowerCase().includes(q) ||
      ev.actorRole.toLowerCase().includes(q)
    );
  });

  const quickLinks: Array<{ href: string; label: string; allowed: boolean }> = [
    {
      href: '/users',
      label: 'Manage Users',
      allowed: hasAdminPermission(
        admin,
        AdminPermission.USERS_READ,
        PermissionModule.USERS,
        PermissionAction.READ,
      ),
    },
    {
      href: '/templates',
      label: 'Portfolio Templates',
      allowed: canReadTemplates,
    },
    {
      href: '/resumes',
      label: 'Resume Analytics',
      allowed: canReadResumes,
    },
    {
      href: '/social',
      label: 'Moderation',
      allowed: canReadSocial,
    },
    {
      href: '/admins',
      label: 'Admin Roles',
      allowed: admin.role === Role.SUPER_ADMIN,
    },
    {
      href: '/settings',
      label: 'Platform Settings',
      allowed: hasAdminPermission(
        admin,
        AdminPermission.SETTINGS_READ,
        PermissionModule.SETTINGS,
        PermissionAction.READ,
      ),
    },
  ].filter((l) => l.allowed);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">
              Platform Operations Dashboard
            </h1>
            <span className="rounded-full bg-slate-900 dark:bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold text-white dark:text-zinc-900">
              {admin.role}
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Real-time user acquisition, portfolio &amp; resume adoption, engagement signals, and governance audit logs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="rounded-lg border border-slate-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-50"
          >
            {loading ? (
              <span className="inline-flex items-center gap-1.5">
                <Spinner size="sm" /> Refreshing...
              </span>
            ) : (
              'Refresh Metrics'
            )}
          </button>
          {quickLinks.slice(0, 3).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* Top 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Registered Users
          </p>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-bold">
              {metrics ? metrics.totalRegisteredUsers : '—'}
            </p>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {metrics ? `${activePct}% active` : ''}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${activePct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            {metrics ? (
              `${metrics.activeUsers} active accounts`
            ) : (
              <Skeleton className="h-3 w-28" />
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            New Registrations
          </p>
          <p className="text-2xl font-bold">
            {metrics ? `+${metrics.growth.monthly}` : '—'}
          </p>
          <div className="space-y-1 text-[11px]">
            <div className="flex justify-between text-slate-500">
              <span>Today: +{metrics?.growth.daily ?? 0}</span>
              <span>7d: +{metrics?.growth.weekly ?? 0}</span>
              <span>30d: +{metrics?.growth.monthly ?? 0}</span>
            </div>
            <div className="grid grid-cols-3 gap-1 h-1.5">
              <div className="rounded bg-indigo-200 dark:bg-indigo-950 overflow-hidden">
                <div
                  className="h-full bg-indigo-600"
                  style={{
                    width: `${Math.round(((metrics?.growth.daily || 0) / maxGrowth) * 100)}%`,
                  }}
                />
              </div>
              <div className="rounded bg-indigo-200 dark:bg-indigo-950 overflow-hidden">
                <div
                  className="h-full bg-indigo-600"
                  style={{
                    width: `${Math.round(((metrics?.growth.weekly || 0) / maxGrowth) * 100)}%`,
                  }}
                />
              </div>
              <div className="rounded bg-indigo-600" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Resumes &amp; Exports
          </p>
          <p className="text-2xl font-bold">
            {metrics
              ? `${metrics.totalResumesCreated} / ${metrics.totalResumesDownloaded}`
              : '—'}
          </p>
          <p className="text-xs text-slate-500">
            {resumeAnalytics
              ? `PDF: ${resumeAnalytics.exportsByFormat.PDF || 0} · DOCX: ${resumeAnalytics.exportsByFormat.DOCX || 0}`
              : 'Created / Exported'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Social &amp; Moderation
          </p>
          <p className="text-2xl font-bold">
            {metrics ? metrics.totalPosts : '—'}
          </p>
          <div className="text-xs text-slate-500">
            {metrics ? (
              `${metrics.engagementMetrics.totalConnections} connections · ${engagementTotal} interactions`
            ) : (
              <Skeleton className="h-3 w-36" />
            )}
          </div>
          {canReadSocial ? (
            <p
              className={`text-[11px] font-medium ${
                pendingReports > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {pendingReports} pending content reports
            </p>
          ) : null}
        </div>
      </div>

      {/* Middle Breakdown Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Engagement Breakdown */}
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Engagement Signals</h2>
            <span className="text-xs text-slate-500 font-mono">
              {engagementTotal} total
            </span>
          </div>
          <div className="space-y-3 text-xs">
            {[
              ['Connections', metrics?.engagementMetrics.totalConnections ?? 0, 'bg-indigo-600'],
              ['Post Likes', metrics?.engagementMetrics.totalLikes ?? 0, 'bg-rose-500'],
              ['Comments', metrics?.engagementMetrics.totalComments ?? 0, 'bg-sky-500'],
              ['Shares', metrics?.engagementMetrics.totalShares ?? 0, 'bg-emerald-500'],
            ].map(([label, val, barColor]) => {
              const num = Number(val);
              const pct =
                engagementTotal > 0 ? Math.round((num / engagementTotal) * 100) : 0;
              return (
                <div key={String(label)} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-medium">{label}</span>
                    <span className="font-mono text-slate-500">{num}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Portfolio & Resume Template Pulse */}
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Template Catalog Health</h2>
            {canReadTemplates ? (
              <Link
                href="/templates"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Manage →
              </Link>
            ) : null}
          </div>

          {canReadTemplates ? (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-slate-200 dark:border-zinc-800 p-2.5">
                  <p className="text-[10px] uppercase text-slate-500">Published</p>
                  <p className="text-lg font-bold">{publishedTplCount}</p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-zinc-800 p-2.5">
                  <p className="text-[10px] uppercase text-slate-500">Featured</p>
                  <p className="text-lg font-bold">{featuredTplCount}</p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-zinc-800 p-2.5">
                  <p className="text-[10px] uppercase text-slate-500">Portfolios</p>
                  <p className="text-lg font-bold">{totalPortfolioUses}</p>
                </div>
              </div>

              {resumeAnalytics?.popularTemplates?.length ? (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Resume Templates ({resumeAnalytics.popularTemplates.length})
                  </p>
                  <div className="space-y-1 max-h-28 overflow-y-auto">
                    {resumeAnalytics.popularTemplates.map((rt) => (
                      <div
                        key={rt.templateId}
                        className="flex justify-between text-xs border-b border-slate-100 dark:border-zinc-800 pb-1 last:border-0"
                      >
                        <span className="truncate">{rt.templateName}</span>
                        <span className="font-mono text-slate-500 shrink-0">
                          {rt.resumeCount} CVs · {rt.exportCount} exp
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Template metrics require Portfolio Template read permissions.
            </p>
          )}
        </div>

        {/* Admin Modules Quick Links */}
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h2 className="text-sm font-semibold">Administrative Modules</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Role-scoped shortcuts for your {admin.role} session.
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {quickLinks.map((ql) => (
              <Link
                key={ql.href}
                href={ql.href}
                className="rounded-lg border border-slate-200 dark:border-zinc-800 px-3 py-2.5 font-medium hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-colors"
              >
                {ql.label} →
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Activity Table */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">
              Recent Administrative Activity
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Immutable audit trail for sensitive platform operations.
            </p>
          </div>
          <input
            type="search"
            value={auditFilter}
            onChange={(e) => setAuditFilter(e.target.value)}
            placeholder="Filter action, target, or role..."
            className="w-full sm:w-64 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-xs"
          />
        </div>

        {!metrics ? (
          <TableSkeleton rows={5} columns={5} />
        ) : filteredAudit.length === 0 ? (
          <p className="text-xs text-slate-500">
            No matching audit events found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-zinc-800 text-slate-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Action</th>
                  <th className="py-2 pr-4 font-medium">Actor Role</th>
                  <th className="py-2 pr-4 font-medium">Target</th>
                  <th className="py-2 pr-4 font-medium">Reason</th>
                  <th className="py-2 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {filteredAudit.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2.5 pr-4">
                      <span className="rounded bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 font-mono text-[11px]">
                        {ev.action}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 font-medium">{ev.actorRole}</td>
                    <td className="py-2.5 pr-4">{ev.targetType}</td>
                    <td className="py-2.5 pr-4 text-slate-500 max-w-xs truncate">
                      {ev.reason || '—'}
                    </td>
                    <td className="py-2.5 text-slate-500 whitespace-nowrap">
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
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminAuthGuard
      requiredPermission={AdminPermission.DASHBOARD_READ}
      requiredModule={PermissionModule.DASHBOARD}
      requiredAction={PermissionAction.READ}
    >
      {(admin) => (
        <AdminShell admin={admin}>
          <AdminDashboardContent admin={admin} />
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
