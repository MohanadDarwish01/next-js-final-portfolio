'use client';

import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '../../../ui';

export default function ProjectSaveRecoveryNotice({
  visible = false,
  createdProjectId = null,
  retryWillPublish = false,
  isPending = false,
  disabled = false,
  onRetry,
  t,
}) {
  if (!visible) return null;

  const copy = t?.builder?.publication?.recovery || {};
  const descWithId = (copy.descWithId || '').replace(
    '{id}',
    String(createdProjectId ?? '')
  );

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/25 px-4 py-2.5 text-xs"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--studio-warning)]"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="font-bold text-[var(--studio-text)]">{copy.title}</p>
          <p className="mt-0.5 text-[11px] text-[var(--studio-text-secondary)]">
            {createdProjectId ? descWithId : copy.desc}
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        leftIcon={RotateCcw}
        loading={isPending}
        disabled={disabled}
        onClick={onRetry}
      >
        {retryWillPublish ? copy.retryPublish : copy.retry}
      </Button>
    </div>
  );
}
