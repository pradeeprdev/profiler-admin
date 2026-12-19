import React from 'react';
import { cn } from './utils';

export interface NavItem {
  href: string;
  label: string;
  active?: boolean;
}

export interface AppShellProps {
  brandName: string;
  brandBadge?: string;
  sidebarTone?: 'light' | 'dark';
  navItems: NavItem[];
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  renderLink?: (item: NavItem, className: string) => React.ReactNode;
}

export function AppShell({
  brandName,
  brandBadge,
  sidebarTone = 'light',
  navItems,
  headerRight,
  children,
  renderLink,
}: AppShellProps) {
  const isDark = sidebarTone === 'dark';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row">
      <aside
        className={cn(
          'w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r p-4 flex flex-col gap-6',
          isDark
            ? 'bg-slate-950 text-slate-100 border-slate-800'
            : 'bg-white text-slate-900 border-slate-200',
        )}
      >
        <div className="flex items-center justify-between gap-2 px-2">
          <span className="text-lg font-bold tracking-tight">{brandName}</span>
          {brandBadge ? (
            <span
              className={cn(
                'rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
                isDark
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-indigo-50 text-indigo-700 border border-indigo-200',
              )}
            >
              {brandBadge}
            </span>
          ) : null}
        </div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const cls = cn(
              'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              item.active
                ? isDark
                  ? 'bg-slate-800 text-white'
                  : 'bg-indigo-50 text-indigo-700'
                : isDark
                  ? 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
            );
            return (
              <React.Fragment key={item.href}>
                {renderLink ? (
                  renderLink(item, cls)
                ) : (
                  <a href={item.href} className={cls}>
                    {item.label}
                  </a>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-slate-200 bg-white px-6 flex items-center justify-between">
          <div className="text-sm font-medium text-slate-500">{brandName}</div>
          <div className="flex items-center gap-3">{headerRight}</div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
