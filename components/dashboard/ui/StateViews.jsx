'use client';

import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { useDashboardLocale } from '../i18n';
import { Button } from './Button';

export function LoadingState({
  label,
  variant = 'skeleton', // 'skeleton' | 'spinner'
  rows = 3,
  className = '',
}) {
  if (variant === 'spinner') {
    return (
      <div
        role="status"
        aria-busy="true"
        className={`flex min-h-[180px] flex-col items-center justify-center gap-2.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-8 text-center ${className}`}
      >
        <Loader2
          aria-hidden="true"
          className="h-5 w-5 animate-spin motion-reduce:animate-none text-[var(--studio-accent)]"
        />
        {label && (
          <p className="text-xs font-medium text-[var(--studio-muted)]">{label}</p>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-busy="true"
      className={`space-y-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 ${className}`}
    >
      <div className="studio-skeleton h-4 w-1/3 rounded-md" />
      <div className="space-y-2.5 pt-1">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="studio-skeleton h-10 w-full rounded-lg" />
        ))}
      </div>
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--studio-border-dashed)] bg-[var(--studio-surface)]/70 px-6 py-12 text-center ${className}`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--studio-border-control)] bg-[var(--studio-surface-elevated)] text-[var(--studio-muted)]">
        <Icon aria-hidden="true" className="h-5 w-5" />
      </div>
      {title && (
        <h3 className="text-sm font-bold text-[var(--studio-text)]">{title}</h3>
      )}
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--studio-muted)]">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title,
  message,
  onRetry,
  retryLabel,
  className = '',
}) {
  const { t } = useDashboardLocale();
  const resolvedRetryLabel = retryLabel ?? t.overview.retry;

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)]/50 px-6 py-10 text-center ${className}`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)] text-[var(--studio-danger)]">
        <AlertCircle aria-hidden="true" className="h-5 w-5" />
      </div>
      {title && (
        <h3 className="text-sm font-bold text-[var(--studio-text)]">{title}</h3>
      )}
      {message && (
        <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--studio-text-secondary)]">
          {message}
        </p>
      )}
      {onRetry && (
        <div className="mt-5">
          <Button variant="secondary" size="sm" leftIcon={RefreshCw} onClick={onRetry}>
            {resolvedRetryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
