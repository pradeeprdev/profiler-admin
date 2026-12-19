'use client';

import { AdminAuthGuard } from '../../components/AdminAuthGuard';
import { AdminShell } from '../../components/AdminShell';
import { AdminPermission } from '../../shared/types';
import { StatCard } from '../../shared/ui';

export default function AdminAnalyticsPage() {
  return (
    <AdminAuthGuard requiredPermission={AdminPermission.ANALYTICS_READ}>
      {(admin) => (
        <AdminShell admin={admin}>
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Platform Analytics
              </h1>
              <p className="text-sm text-slate-600">
                User acquisition, retention, engagement, feature usage, registration trends, and platform growth.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard label="30-Day Acquisition" value="—" />
              <StatCard label="7-Day Retention" value="—" />
              <StatCard label="Feature Adoption" value="—" />
            </div>
          </div>
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
