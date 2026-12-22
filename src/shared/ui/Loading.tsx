import React from 'react';
import { cn } from './utils';

export function Spinner({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClass =
    size === 'sm' ? 'h-4 w-4 border-2' : size === 'lg' ? 'h-9 w-9 border-[3px]' : 'h-6 w-6 border-2';

  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        'inline-block rounded-full border-current/20 border-t-current animate-spin shrink-0',
        sizeClass,
        className,
      )}
    />
  );
}

export function PageLoader({
  label = 'Loading console...',
  darkOnly = false,
}: {
  label?: string;
  darkOnly?: boolean;
}) {
  return (
    <div
      className={cn(
        'min-h-screen flex flex-col items-center justify-center px-4 gap-4',
        darkOnly
          ? 'bg-slate-950 text-slate-200'
          : 'bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-200',
      )}
    >
      <div className="relative flex items-center justify-center">
        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-500 to-indigo-600 text-white font-bold text-lg flex items-center justify-center shadow-lg shadow-indigo-600/25">
          P
        </div>
        <span className="absolute -inset-2 rounded-3xl border-2 border-indigo-500/25 border-t-amber-400 animate-spin" />
      </div>
      <div className="text-center space-y-1">
        <p className="text-sm font-medium tracking-tight">{label}</p>
        <p className="text-[11px] opacity-60">Verifying administrative access</p>
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-md bg-slate-200/80 dark:bg-zinc-800/80',
        className,
      )}
    />
  );
}

export function CardGridSkeleton({
  count = 4,
  columns = 2,
}: {
  count?: number;
  columns?: 2 | 3;
}) {
  return (
    <div
      className={cn(
        'grid gap-5',
        columns === 3 ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2',
      )}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden"
        >
          <Skeleton className="h-44 w-full rounded-none" />
          <div className="p-4 space-y-3">
            <div className="flex justify-between gap-3">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
            <div className="pt-2 flex justify-between items-center border-t border-slate-100 dark:border-zinc-800">
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-7 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="p-4 space-y-3">
      <div
        className="grid gap-4 pb-2 border-b border-slate-200 dark:border-zinc-800"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: columns }).map((_, idx) => (
          <Skeleton key={idx} className="h-3 w-20" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          className="grid gap-4 py-2 items-center border-b border-slate-100 dark:border-zinc-800/70 last:border-0"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((__, cIdx) => (
            <Skeleton
              key={cIdx}
              className={cIdx === 0 ? 'h-3.5 w-4/5' : 'h-3 w-3/5'}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
