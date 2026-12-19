'use client';

import { AdminAuthGuard } from '../../components/AdminAuthGuard';
import { AdminShell } from '../../components/AdminShell';
import { AdminPermission } from '../../shared/types';
import { Card, StatCard } from '../../shared/ui';

export default function AdminResumesPage() {
  return (
    <AdminAuthGuard requiredPermission={AdminPermission.RESUMES_ANALYTICS_READ}>
      {(admin) => (
        <AdminShell admin={admin}>
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Resume Analytics
              </h1>
              <p className="text-sm text-slate-600">
                Track total resumes created, popular templates, and PDF/Word export statistics.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Total Resumes Created" value="—" />
              <StatCard label="Total Exports (PDF / DOCX)" value="—" />
              <StatCard label="Top Template" value="—" />
            </div>

            <Card>
              <h2 className="font-semibold text-slate-900">
                Strict Data Isolation Policy
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Administrators cannot casually edit or browse users&apos; resumes. Exceptional support inspection requires{' '}
                <code className="text-xs">resumes:support_read</code>, a documented ticket/reason, and audit logging via{' '}
                <code className="text-xs">POST /api/v1/admin/resumes/:id/support-view</code>.
              </p>
            </Card>
          </div>
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
