'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { adminFetch, setAdminSession } from '../../lib/admin-api';
import { AuthResponse } from '../../shared/types';
import { Button, Card } from '../../shared/ui';
import { loginSchema } from '../../shared/validation';

const IS_DEV = process.env.NODE_ENV !== 'production';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(IS_DEV ? 'admin@profiler.local' : '');
  const [password, setPassword] = useState(IS_DEV ? 'Admin@12345!' : '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError('Enter a valid administrator email and password.');
      return;
    }

    setLoading(true);
    try {
      const session = await adminFetch<AuthResponse>('/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setAdminSession(session);
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <Card className="w-full max-w-md border-slate-800 bg-slate-900 text-slate-100">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Profiler Admin</h1>
          <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300 border border-amber-500/40">
            Private Console
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Authorized ADMIN and SUPER_ADMIN accounts only. Public registration is disabled.
        </p>
        {IS_DEV ? (
          <p className="mt-2 rounded bg-slate-800/80 px-2.5 py-1.5 text-[11px] text-slate-300">
            Dev default Super Admin credentials pre-filled for quick sign-in.
          </p>
        ) : null}

        {error ? (
          <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300">
              Administrator Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign in to Admin Console'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
