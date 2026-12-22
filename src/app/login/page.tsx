'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { adminFetch, setAdminSession } from '../../lib/admin-api';
import { AuthResponse } from '../../shared/types';
import { Spinner } from '../../shared/ui';
import { loginSchema } from '../../shared/validation';

const DEFAULT_ADMIN_EMAIL = 'admin@profiler.local';
const DEFAULT_ADMIN_PASSWORD = 'Admin@12345!';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(DEFAULT_ADMIN_EMAIL);
  const [password, setPassword] = useState(DEFAULT_ADMIN_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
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

  function handleFillDefault() {
    setEmail(DEFAULT_ADMIN_EMAIL);
    setPassword(DEFAULT_ADMIN_PASSWORD);
    setError(null);
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-slate-950 text-slate-100">
      {/* Left Security & Operations Overview */}
      <aside className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#060913] border-r border-slate-800/80 p-12 flex-col justify-between">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.14),_transparent_50%),radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.22),_transparent_55%)]" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-lg shadow-amber-500/20">
              P
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Profiler Admin
            </span>
          </div>
          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-amber-300">
            Internal Console
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <h2 className="text-4xl font-bold tracking-tight leading-[1.12] text-white">
            Platform governance, analytics, and template control.
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Restricted exclusively to authorized <code className="text-amber-300">ADMIN</code> and{' '}
            <code className="text-amber-300">SUPER_ADMIN</code> accounts. Public registration is disabled and all sensitive operations are recorded in immutable audit logs.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              ['RBAC Enforcement', 'Granular Module × Action matrix'],
              ['Audit Logging', 'Every admin mutation tracked'],
              ['Template Studio', 'Versioned portfolio & CV catalog'],
              ['Data Isolation', 'Support view requires reason & role'],
            ].map(([title, sub]) => (
              <div
                key={title}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5"
              >
                <p className="text-xs font-semibold text-white">{title}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 border-t border-slate-800/80 pt-6">
          <span>Protected AppScope: ADMIN</span>
          <span>PostgreSQL · NestJS RBAC · Cloudflare R2</span>
        </div>
      </aside>

      {/* Right Login Card */}
      <main className="lg:col-span-6 flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-7 sm:p-8 shadow-2xl shadow-black/50 backdrop-blur-sm space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Administrator Sign In
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                Authenticate with your privileged console credentials.
              </p>
            </div>
            <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300 shrink-0">
              Restricted
            </span>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-slate-950/70 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-semibold text-slate-200">
                Default Super Admin Pre-Filled
              </p>
              <p className="text-[11px] text-slate-400 font-mono">
                {DEFAULT_ADMIN_EMAIL}
              </p>
            </div>
            <button
              type="button"
              onClick={handleFillDefault}
              className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 shrink-0"
            >
              Refill Default
            </button>
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-slate-300"
              >
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white transition-shadow focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 pr-16 text-sm text-white transition-shadow focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-2.5 my-auto h-7 rounded-md px-2 text-[11px] font-medium text-slate-400 hover:text-white"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:from-indigo-500 hover:to-indigo-400 transition-all disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <Spinner size="sm" /> Authenticating...
                </span>
              ) : (
                'Sign in to Admin Console'
              )}
            </button>
          </form>

          <p className="text-center text-[11px] text-slate-500">
            Session protected by AppScope separation &amp; backend RBAC verification.
          </p>
        </div>
      </main>
    </div>
  );
}
