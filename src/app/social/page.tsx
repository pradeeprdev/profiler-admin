'use client';

import { AdminAuthGuard } from '../../components/AdminAuthGuard';
import { AdminShell } from '../../components/AdminShell';
import { AdminPermission } from '../../shared/types';
import { Card, EmptyState } from '../../shared/ui';

export default function AdminSocialPage() {
  return (
    <AdminAuthGuard requiredPermission={AdminPermission.SOCIAL_READ}>
      {(admin) => (
        <AdminShell admin={admin}>
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Social Management & Moderation
              </h1>
              <p className="text-sm text-slate-600">
                Monitor public posts, review reported posts & comments, remove policy-violating content, and track moderation history.
              </p>
            </div>

            <Card>
              <h2 className="font-semibold text-slate-900">
                Private Conversation Privacy Guarantee
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Private user conversations are not exposed in general admin browsing. Exceptional access requires{' '}
                <code className="text-xs">messages:exceptional_read</code>, documented justification, and audit logging via{' '}
                <code className="text-xs">POST /api/v1/admin/social/conversations/:id/exceptional-access</code>.
              </p>
            </Card>

            <EmptyState
              title="Moderation Queue Foundation Ready"
              description="Backed by /api/v1/admin/social/posts, /reports, /reports/:id/decision, and /moderation-history."
            />
          </div>
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
