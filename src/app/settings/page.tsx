'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AdminAuthGuard } from '../../components/AdminAuthGuard';
import { AdminShell } from '../../components/AdminShell';
import { adminFetch, hasAdminPermission } from '../../lib/admin-api';
import { AdminPermission, AuthenticatedUser } from '../../shared/types';
import { Button, Card } from '../../shared/ui';

interface ResumeTemplateItem {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string;
  isActive: boolean;
  sortOrder: number;
}

function AdminSettingsWorkspace({ admin }: { admin: AuthenticatedUser }) {
  const [templates, setTemplates] = useState<ResumeTemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const canManage = hasAdminPermission(admin, AdminPermission.SETTINGS_MANAGE);

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminFetch<ResumeTemplateItem[]>(
        '/admin/settings/templates',
      );
      setTemplates(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load resume templates',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  async function toggleTemplateActive(tpl: ResumeTemplateItem) {
    if (!canManage) return;
    try {
      await adminFetch(`/admin/settings/templates/${tpl.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !tpl.isActive }),
      });
      await loadTemplates();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
          Platform Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          Manage platform configuration, feature flags, resume templates, maintenance mode, and platform policies.
        </p>
      </div>

      {error ? (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-zinc-100">
            Feature Controls &amp; Maintenance Mode
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Audited updates via{' '}
            <code className="text-xs">GET/PUT /api/v1/admin/settings/:key</code>.
          </p>
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-zinc-100">
            Resume Template Catalog ({templates.length})
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Enable, disable, and configure resume templates via{' '}
            <code className="text-xs">/api/v1/admin/settings/templates</code>.
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100 mb-3">
          Resume Templates
        </h2>
        {loading ? (
          <p className="text-xs text-slate-500">Loading resume templates...</p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-zinc-800">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{tpl.name}</span>
                    <span className="rounded bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-mono">
                      {tpl.slug}
                    </span>
                    <span className="rounded bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 text-[10px] uppercase text-indigo-700 dark:text-indigo-300">
                      {tpl.category}
                    </span>
                  </div>
                  {tpl.description ? (
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      {tpl.description}
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant={tpl.isActive ? 'secondary' : 'primary'}
                  disabled={!canManage}
                  onClick={() => toggleTemplateActive(tpl)}
                >
                  {tpl.isActive ? 'Active (Disable)' : 'Disabled (Enable)'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminAuthGuard requiredPermission={AdminPermission.SETTINGS_READ}>
      {(admin) => (
        <AdminShell admin={admin}>
          <AdminSettingsWorkspace admin={admin} />
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
