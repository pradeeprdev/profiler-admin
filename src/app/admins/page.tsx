'use client';

import { AdminAuthGuard } from '../../components/AdminAuthGuard';
import { AdminShell } from '../../components/AdminShell';
import { AdminPermission } from '../../shared/types';
import { Badge, Card, EmptyState } from '../../shared/ui';

export default function AdminManagementPage() {
  return (
    <AdminAuthGuard
      requireSuperAdmin
      requiredPermission={AdminPermission.ADMINS_MANAGE}
    >
      {(admin) => (
        <AdminShell admin={admin}>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Admin Management
                </h1>
                <p className="text-sm text-slate-600">
                  Create administrator accounts, assign roles & granular permissions, revoke access, and review admin activity logs.
                </p>
              </div>
              <Badge tone="warning">SUPER_ADMIN ONLY</Badge>
            </div>

            <Card>
              <p className="text-sm text-slate-600">
                Protected by <code className="text-xs">@Roles(Role.SUPER_ADMIN)</code> and{' '}
                <code className="text-xs">admins:manage</code> under{' '}
                <code className="text-xs">/api/v1/admin/admins</code>.
              </p>
            </Card>

            <EmptyState
              title="Administrator Governance Foundation Ready"
              description="Supports creating ADMIN/SUPER_ADMIN accounts, assigning granular AdminPermission grants, revoking access, and auditing activity."
            />
          </div>
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
