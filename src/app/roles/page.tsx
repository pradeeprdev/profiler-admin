'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AdminAuthGuard } from '../../components/AdminAuthGuard';
import { AdminShell } from '../../components/AdminShell';
import { adminFetch } from '../../lib/admin-api';
import {
  AdminPermission,
  ModulePermissionGrant,
  PermissionAction,
  PermissionModule,
  PermissionScope,
  Role,
  RoleDefinitionSummary,
} from '../../shared/types';
import { CardGridSkeleton } from '../../shared/ui';
import { createRoleSchema } from '../../shared/validation';

const MODULES = Object.values(PermissionModule);
const ACTIONS = Object.values(PermissionAction);

function RolesManager({ currentRole }: { currentRole: Role }) {
  const [roles, setRoles] = useState<RoleDefinitionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create custom role modal
  const [createOpen, setCreateOpen] = useState(false);
  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isAdminConsoleAllowed, setIsAdminConsoleAllowed] = useState(false);
  const [draftGrants, setDraftGrants] = useState<ModulePermissionGrant[]>([]);

  // Edit role modal
  const [editingRole, setEditingRole] = useState<RoleDefinitionSummary | null>(
    null,
  );
  const [editGrants, setEditGrants] = useState<ModulePermissionGrant[]>([]);
  const [editReason, setEditReason] = useState('');

  const loadRoles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetch<RoleDefinitionSummary[]>('/admin/roles');
      setRoles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load roles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  function toggleGrant(
    list: ModulePermissionGrant[],
    setter: (next: ModulePermissionGrant[]) => void,
    module: PermissionModule,
    action: PermissionAction,
  ) {
    const exists = list.some((g) => g.module === module && g.action === action);
    if (exists) {
      setter(list.filter((g) => !(g.module === module && g.action === action)));
    } else {
      setter([...list, { module, action, scope: PermissionScope.ALL }]);
    }
  }

  function updateGrantScope(
    list: ModulePermissionGrant[],
    setter: (next: ModulePermissionGrant[]) => void,
    module: PermissionModule,
    scope: PermissionScope,
  ) {
    setter(
      list.map((g) => (g.module === module ? { ...g, scope } : g)),
    );
  }

  async function handleCreateRole(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = createRoleSchema.safeParse({
      key: key.toUpperCase().replace(/\s+/g, '_'),
      name,
      ...(description ? { description } : {}),
      isAdminConsoleAllowed,
      permissions: draftGrants,
    });
    if (!parsed.success) {
      setError('Check role key (UPPER_SNAKE_CASE) and name.');
      return;
    }

    try {
      await adminFetch('/admin/roles', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setCreateOpen(false);
      setKey('');
      setName('');
      setDescription('');
      setDraftGrants([]);
      await loadRoles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create role');
    }
  }

  async function handleSaveRolePermissions(e: React.FormEvent) {
    e.preventDefault();
    if (!editingRole) return;
    setError(null);

    try {
      await adminFetch(`/admin/roles/${editingRole.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          permissions: editGrants,
          reason: editReason || 'Role permissions matrix updated',
        }),
      });
      setEditingRole(null);
      await loadRoles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role');
    }
  }

  async function handleDeleteRole(id: string) {
    setError(null);
    try {
      await adminFetch(`/admin/roles/${id}`, { method: 'DELETE' });
      await loadRoles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete role');
    }
  }

  function renderMatrix(
    grants: ModulePermissionGrant[],
    setter: (next: ModulePermissionGrant[]) => void,
  ) {
    return (
      <div className="overflow-x-auto border border-slate-200 dark:border-zinc-800 rounded-lg">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-zinc-950/60 border-b border-slate-200 dark:border-zinc-800 text-slate-500">
            <tr>
              <th className="px-3 py-2 font-medium">Module</th>
              {ACTIONS.map((a) => (
                <th key={a} className="px-3 py-2 font-medium text-center">
                  {a}
                </th>
              ))}
              <th className="px-3 py-2 font-medium">Scope</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
            {MODULES.map((mod) => {
              const currentScope =
                grants.find((g) => g.module === mod)?.scope ||
                PermissionScope.ALL;
              return (
                <tr key={mod}>
                  <td className="px-3 py-2 font-mono">{mod}</td>
                  {ACTIONS.map((act) => {
                    const checked = grants.some(
                      (g) => g.module === mod && g.action === act,
                    );
                    return (
                      <td key={act} className="px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleGrant(grants, setter, mod, act)
                          }
                        />
                      </td>
                    );
                  })}
                  <td className="px-3 py-2">
                    <select
                      value={currentScope}
                      onChange={(e) =>
                        updateGrantScope(
                          grants,
                          setter,
                          mod,
                          e.target.value as PermissionScope,
                        )
                      }
                      className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-0.5 text-[11px]"
                    >
                      {Object.values(PermissionScope).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Roles &amp; Permission Matrix
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Configure system default roles, custom roles, module access, and action-level CRUD permissions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="rounded-md bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          + Create Custom Role
        </button>
      </div>

      {error ? (
        <div className="rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {loading ? (
        <CardGridSkeleton count={4} columns={2} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {roles.map((r) => (
            <div
              key={r.id}
              className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold">{r.name}</h2>
                    <p className="text-[11px] font-mono text-slate-500">
                      {r.key} · {r.userCount} users
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {r.isSystem ? (
                      <span className="rounded bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-medium">
                        System
                      </span>
                    ) : (
                      <span className="rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 text-[10px] font-medium">
                        Custom
                      </span>
                    )}
                    {r.isAdminConsoleAllowed ? (
                      <span className="rounded bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 px-2 py-0.5 text-[10px] font-medium">
                        Admin Console
                      </span>
                    ) : null}
                  </div>
                </div>
                {r.description ? (
                  <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400">
                    {r.description}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-1">
                  {r.permissions.slice(0, 8).map((p, idx) => (
                    <span
                      key={`${p.module}-${p.action}-${idx}`}
                      className="rounded border border-slate-200 dark:border-zinc-700 px-1.5 py-0.5 text-[10px] font-mono"
                    >
                      {p.module}:{p.action}
                    </span>
                  ))}
                  {r.permissions.length > 8 ? (
                    <span className="text-[10px] text-slate-500 py-0.5 px-1">
                      +{r.permissions.length - 8} more
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-zinc-800 text-xs">
                {r.key !== Role.SUPER_ADMIN ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRole(r);
                      setEditGrants(r.permissions);
                      setEditReason('');
                    }}
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                  >
                    Edit Permissions
                  </button>
                ) : (
                  <span className="text-slate-400">Immutable</span>
                )}
                {!r.isSystem ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteRole(r.id)}
                    className="text-rose-600 hover:underline"
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Custom Role Modal */}
      {createOpen ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateRole}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Create Custom Role</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-xs text-slate-500"
              >
                Close
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium">
                  Role Key (UPPER_SNAKE_CASE)
                </label>
                <input
                  type="text"
                  required
                  placeholder="QA_LEAD"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="QA Lead"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
              />
            </div>

            {currentRole === Role.SUPER_ADMIN ? (
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={isAdminConsoleAllowed}
                  onChange={(e) => setIsAdminConsoleAllowed(e.target.checked)}
                />
                Allow Admin Console sign-in for this role
              </label>
            ) : null}

            {renderMatrix(draftGrants, setDraftGrants)}

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Create Custom Role
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Edit Role Matrix Modal */}
      {editingRole ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveRolePermissions}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">
                Edit Permissions — {editingRole.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingRole(null)}
                className="text-xs text-slate-500"
              >
                Close
              </button>
            </div>

            {renderMatrix(editGrants, setEditGrants)}

            <div>
              <label className="block text-xs font-medium">
                Audit Reason (required)
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                placeholder="Reason for updating permission matrix"
                className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Save Matrix
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminRolesPage() {
  return (
    <AdminAuthGuard
      requiredPermission={AdminPermission.ROLES_READ}
      requiredModule={PermissionModule.ROLES}
      requiredAction={PermissionAction.READ}
    >
      {(admin) => (
        <AdminShell admin={admin}>
          <RolesManager currentRole={admin.role} />
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
