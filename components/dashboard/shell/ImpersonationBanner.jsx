'use client';

import { ShieldAlert } from 'lucide-react';
import { Button } from '../ui';

export default function ImpersonationBanner({
  tenantSlug,
  bannerText,
  exitLabel,
  isPending = false,
  onExit,
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)] px-4 py-2 text-xs text-[var(--studio-warning)] sm:px-6"
    >
      <div className="flex min-w-0 items-center gap-2">
        <ShieldAlert aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--studio-warning)]" />
        <span className="truncate">
          {bannerText}
          {tenantSlug ? (
            <>
              :{' '}
              <strong dir="ltr" className="font-mono text-[var(--studio-text)]">
                {tenantSlug}
              </strong>
            </>
          ) : null}
        </span>
      </div>

      <Button
        variant="secondary"
        size="sm"
        loading={isPending}
        onClick={onExit}
        className="h-7 border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)] px-3 text-[11px] text-[var(--studio-text)] hover:border-[var(--studio-warning)] hover:bg-[var(--studio-warning-soft)]"
      >
        {exitLabel}
      </Button>
    </div>
  );
}
