'use client';

import { AdminAuthGuard } from '../../components/AdminAuthGuard';
import { AdminShell } from '../../components/AdminShell';
import { AdminPermission } from '../../shared/types';
import { Card } from '../../shared/ui';

export default function AdminSettingsPage() {
  return (
    <AdminAuthGuard requiredPermission={AdminPermission.SETTINGS_READ}>
      {(admin) => (
        <AdminShell admin={admin}>
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Platform Settings
              </h1>
              <p className="text-sm text-slate-600">
                Manage platform configuration, feature flags, resume templates, maintenance mode, and platform policies.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <h2 className="font-semibold text-slate-900">
                  Feature Controls & Maintenance Mode
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Audited updates via{' '}
                  <code className="text-xs">GET/PUT /api/v1/admin/settings/:key</code>.
                </p>
              </Card>
              <Card>
                <h2 className="font-semibold text-slate-900">
                  Resume Template Catalog
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Enable, disable, and configure resume templates via{' '}
                  <code className="text-xs">/api/v1/admin/settings/templates</code>.
                </p>
              </Card>
            </div>
          </div>
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
