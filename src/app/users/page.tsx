'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AdminAuthGuard } from '../../components/AdminAuthGuard';
import { AdminShell } from '../../components/AdminShell';
import { adminFetch } from '../../lib/admin-api';
import {
  AccountStatus,
  AdminPermission,
  AuditLogEntry,
  PaginatedResponse,
  PermissionAction,
  PermissionModule,
  Role,
  RoleDefinitionSummary,
  UserInvitationSummary,
  UserSummary,
} from '../../shared/types';
import { adminUpdateUserSchema, inviteUserSchema } from '../../shared/validation';

interface UserDetailResponse extends UserSummary {
  activityHistory: AuditLogEntry[];
}

function UsersDirectoryContent({ currentRole }: { currentRole: Role }) {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortBy, setSortBy] = useState<
    'createdAt' | 'fullName' | 'lastLoginAt' | 'joiningDate'
  >('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [roles, setRoles] = useState<RoleDefinitionSummary[]>([]);
  const [invitations, setInvitations] = useState<UserInvitationSummary[]>([]);

  // Invite modal state
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invEmail, setInvEmail] = useState('');
  const [invName, setInvName] = useState('');
  const [invRole, setInvRole] = useState<Role>(Role.MEMBER);
  const [invCustomRoleId, setInvCustomRoleId] = useState('');
  const [invDesignation, setInvDesignation] = useState('');
  const [invDepartment, setInvDepartment] = useState('');
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);

  // User detail drawer state
  const [selectedUser, setSelectedUser] = useState<UserDetailResponse | null>(
    null,
  );
  const [editStatus, setEditStatus] = useState<AccountStatus>(
    AccountStatus.ACTIVE,
  );
  const [editRole, setEditRole] = useState<Role>(Role.MEMBER);
  const [editCustomRoleId, setEditCustomRoleId] = useState('');
  const [editDesignation, setEditDesignation] = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editReason, setEditReason] = useState('');
  const [savingUser, setSavingUser] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({
      page: String(page),
      pageSize: '15',
      sortBy,
      sortOrder,
    });
    if (search.trim()) params.set('search', search.trim());
    if (statusFilter) params.set('status', statusFilter);
    if (roleFilter) params.set('role', roleFilter);

    try {
      const res = await adminFetch<PaginatedResponse<UserSummary>>(
        `/admin/users?${params.toString()}`,
      );
      setUsers(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, roleFilter, sortBy, sortOrder]);

  const loadAux = useCallback(async () => {
    await Promise.all([
      adminFetch<RoleDefinitionSummary[]>('/admin/roles')
        .then(setRoles)
        .catch(() => undefined),
      adminFetch<UserInvitationSummary[]>('/admin/users/invitations')
        .then(setInvitations)
        .catch(() => undefined),
    ]);
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    void loadAux();
  }, [loadAux]);

  async function handleInviteSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setGeneratedToken(null);

    const parsed = inviteUserSchema.safeParse({
      email: invEmail,
      fullName: invName,
      role: invRole,
      customRoleId: invCustomRoleId || null,
      ...(invDesignation ? { designation: invDesignation } : {}),
      ...(invDepartment ? { department: invDepartment } : {}),
    });
    if (!parsed.success) {
      setError('Please enter valid invitation details.');
      return;
    }

    try {
      const created = await adminFetch<UserInvitationSummary>(
        '/admin/users/invite',
        { method: 'POST', body: JSON.stringify(parsed.data) },
      );
      setGeneratedToken(created.inviteToken || null);
      setInvEmail('');
      setInvName('');
      setInvDesignation('');
      setInvDepartment('');
      await loadAux();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invitation failed');
    }
  }

  async function openUserDetail(userId: string) {
    setError(null);
    try {
      const detail = await adminFetch<UserDetailResponse>(
        `/admin/users/${userId}`,
      );
      setSelectedUser(detail);
      setEditStatus(detail.status);
      setEditRole(detail.role);
      setEditCustomRoleId(detail.customRoleId || '');
      setEditDesignation(detail.designation || '');
      setEditDepartment(detail.department || '');
      setEditReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user');
    }
  }

  async function handleSaveUserChanges(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUser) return;
    setError(null);

    const parsed = adminUpdateUserSchema.safeParse({
      status: editStatus,
      role: editRole,
      customRoleId: editCustomRoleId || null,
      designation: editDesignation || null,
      department: editDepartment || null,
      reason: editReason,
    });
    if (!parsed.success) {
      setError('Please provide an audit reason (min 3 characters).');
      return;
    }

    setSavingUser(true);
    try {
      await adminFetch(`/admin/users/${selectedUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify(parsed.data),
      });
      await openUserDetail(selectedUser.id);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user');
    } finally {
      setSavingUser(false);
    }
  }

  async function handleRevokeInvite(inviteId: string) {
    try {
      await adminFetch(`/admin/users/invitations/${inviteId}/revoke`, {
        method: 'POST',
      });
      await loadAux();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Revoke failed');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            User &amp; Organization Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Search, filter, invite, inspect activity, and govern account status &amp; roles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setGeneratedToken(null);
            setInviteOpen(true);
          }}
          className="rounded-md bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          + Invite User
        </button>
      </div>

      {error ? (
        <div className="rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* Filter Toolbar */}
      <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          placeholder="Search name, email, dept..."
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          className="rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs lg:col-span-2"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs"
        >
          <option value="">All Statuses</option>
          {Object.values(AccountStatus).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <select
          value={roleFilter}
          onChange={(e) => {
            setPage(1);
            setRoleFilter(e.target.value);
          }}
          className="rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs"
        >
          <option value="">All Roles</option>
          {Object.values(Role).map((rl) => (
            <option key={rl} value={rl}>
              {rl}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | 'createdAt'
                  | 'fullName'
                  | 'lastLoginAt'
                  | 'joiningDate',
              )
            }
            className="flex-1 rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1.5 text-xs"
          >
            <option value="createdAt">Created</option>
            <option value="fullName">Name</option>
            <option value="joiningDate">Joined</option>
            <option value="lastLoginAt">Last Login</option>
          </select>
          <button
            type="button"
            onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
            className="rounded-md border border-slate-300 dark:border-zinc-700 px-2.5 py-1.5 text-xs uppercase"
          >
            {sortOrder}
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No users match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/60 text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">User</th>
                  <th className="px-4 py-2.5 font-medium">Role</th>
                  <th className="px-4 py-2.5 font-medium">Department</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Joined</th>
                  <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {u.avatarUrl ? (
                          <img
                            src={u.avatarUrl}
                            alt={u.fullName}
                            className="h-7 w-7 rounded-full object-cover"
                          />
                        ) : (
                          <span className="h-7 w-7 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold flex items-center justify-center">
                            {u.fullName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <div className="font-medium">{u.fullName}</div>
                          <div className="text-[11px] text-slate-500">
                            {u.email} · @{u.username}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded border border-slate-200 dark:border-zinc-700 px-2 py-0.5 text-[11px]">
                        {u.customRoleName || u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {u.department || '—'}
                      {u.designation ? ` · ${u.designation}` : ''}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          u.status === AccountStatus.ACTIVE
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : u.status === AccountStatus.SUSPENDED
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(u.joiningDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openUserDetail(u.id)}
                        className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-200 dark:border-zinc-800 px-4 py-2.5 flex items-center justify-between text-xs text-slate-500">
          <span>{total} total users</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded border border-slate-300 dark:border-zinc-700 px-2.5 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <span className="py-1">Page {page}</span>
            <button
              type="button"
              disabled={page * 15 >= total}
              onClick={() => setPage((p) => p + 1)}
              className="rounded border border-slate-300 dark:border-zinc-700 px-2.5 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Pending Invitations */}
      <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
        <h2 className="text-sm font-semibold">Recent Invitations</h2>
        {invitations.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">No invitations sent yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-zinc-800 text-slate-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Invitee</th>
                  <th className="py-2 pr-4 font-medium">Role</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Expires</th>
                  <th className="py-2 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {invitations.map((inv) => {
                  const statusLabel = inv.acceptedAt
                    ? 'Accepted'
                    : inv.revokedAt
                      ? 'Revoked'
                      : 'Pending';
                  return (
                    <tr key={inv.id}>
                      <td className="py-2 pr-4">
                        <span className="font-medium">{inv.fullName}</span> (
                        {inv.email})
                      </td>
                      <td className="py-2 pr-4">{inv.role}</td>
                      <td className="py-2 pr-4">{statusLabel}</td>
                      <td className="py-2 pr-4 text-slate-500">
                        {new Date(inv.expiresAt).toLocaleDateString()}
                      </td>
                      <td className="py-2 text-right">
                        {statusLabel === 'Pending' ? (
                          <button
                            type="button"
                            onClick={() => handleRevokeInvite(inv.id)}
                            className="text-rose-600 hover:underline"
                          >
                            Revoke
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invite User Modal */}
      {inviteOpen ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Invite Organization User</h2>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="text-xs text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            {generatedToken ? (
              <div className="rounded-md border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 p-3 text-xs space-y-1.5">
                <p className="font-medium text-emerald-700 dark:text-emerald-300">
                  Invitation created! Share this token or link:
                </p>
                <p className="font-mono break-all text-[11px] bg-white dark:bg-zinc-950 p-2 rounded">
                  http://localhost:3000/accept-invite?token={generatedToken}
                </p>
              </div>
            ) : null}

            <form onSubmit={handleInviteSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium">Full name</label>
                <input
                  type="text"
                  required
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Email</label>
                <input
                  type="email"
                  required
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium">Base Role</label>
                  <select
                    value={invRole}
                    onChange={(e) => setInvRole(e.target.value as Role)}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                  >
                    <option value={Role.MEMBER}>Member</option>
                    <option value={Role.TEAM_LEAD}>Team Lead</option>
                    <option value={Role.MANAGER}>Manager</option>
                    {currentRole === Role.SUPER_ADMIN ? (
                      <>
                        <option value={Role.ADMIN}>Admin</option>
                        <option value={Role.SUPER_ADMIN}>Super Admin</option>
                      </>
                    ) : null}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium">
                    Custom Role (optional)
                  </label>
                  <select
                    value={invCustomRoleId}
                    onChange={(e) => setInvCustomRoleId(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                  >
                    <option value="">None (use base role)</option>
                    {roles
                      .filter((r) => !r.isSystem)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium">Designation</label>
                  <input
                    type="text"
                    value={invDesignation}
                    onChange={(e) => setInvDesignation(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium">Department</label>
                  <input
                    type="text"
                    value={invDepartment}
                    onChange={(e) => setInvDepartment(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Create Invitation
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {/* User Detail Modal */}
      {selectedUser ? (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold">
                  {selectedUser.fullName} (@{selectedUser.username})
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedUser.email} · ID: {selectedUser.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="text-xs text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={handleSaveUserChanges}
              className="grid gap-3 sm:grid-cols-2 border-t border-slate-200 dark:border-zinc-800 pt-4"
            >
              <div>
                <label className="block text-xs font-medium">Account Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AccountStatus)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                >
                  {Object.values(AccountStatus).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium">Base Role</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as Role)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                >
                  {Object.values(Role).map((rl) => (
                    <option key={rl} value={rl}>
                      {rl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium">Custom Role</label>
                <select
                  value={editCustomRoleId}
                  onChange={(e) => setEditCustomRoleId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                >
                  <option value="">None</option>
                  {roles
                    .filter((r) => !r.isSystem)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium">Designation</label>
                <input
                  type="text"
                  value={editDesignation}
                  onChange={(e) => setEditDesignation(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Department</label>
                <input
                  type="text"
                  value={editDepartment}
                  onChange={(e) => setEditDepartment(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                />
              </div>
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
                  placeholder="Reason for status/role update"
                  className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingUser}
                  className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {savingUser ? 'Saving...' : 'Apply Audited Changes'}
                </button>
              </div>
            </form>

            <div className="border-t border-slate-200 dark:border-zinc-800 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                User Activity History
              </h3>
              {selectedUser.activityHistory.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  No activity logged for this user yet.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
                  {selectedUser.activityHistory.map((ev) => (
                    <li key={ev.id} className="py-2 flex justify-between gap-4">
                      <span>
                        <span className="font-mono">{ev.action}</span>{' '}
                        {ev.reason ? `— ${ev.reason}` : ''}
                      </span>
                      <span className="text-slate-500 shrink-0">
                        {new Date(ev.createdAt).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <AdminAuthGuard
      requiredPermission={AdminPermission.USERS_READ}
      requiredModule={PermissionModule.USERS}
      requiredAction={PermissionAction.READ}
    >
      {(admin) => (
        <AdminShell admin={admin}>
          <UsersDirectoryContent currentRole={admin.role} />
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
