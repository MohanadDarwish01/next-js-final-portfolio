'use client';

import { Plus } from 'lucide-react';

export default function QuickInsertTrigger({
  label,
  ariaLabel,
  disabled = false,
  disabledReason = null,
  expanded = false,
  controlsId = undefined,
  onClick,
}) {
  return (
    <div className="group/insert flex items-center gap-2 py-0.5">
      <div
        aria-hidden="true"
        className={`h-px flex-1 transition-colors motion-reduce:transition-none ${
          expanded
            ? 'bg-[var(--studio-accent)]/60'
            : 'bg-[var(--studio-border)]/70 group-hover/insert:bg-[var(--studio-border-strong)]'
        }`}
      />
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={expanded}
        aria-controls={expanded ? controlsId : undefined}
        aria-label={ariaLabel || label}
        title={disabled && disabledReason ? disabledReason : ariaLabel || label}
        onClick={(e) => {
          e.stopPropagation();
          if (disabled) return;
          onClick?.(e.currentTarget);
        }}
        className={`studio-focus-ring inline-flex min-h-[28px] shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-colors motion-reduce:transition-none lg:min-h-[24px] ${
          disabled
            ? 'cursor-not-allowed border-[var(--studio-border)] bg-[var(--studio-surface)]/40 text-[var(--studio-disabled)] opacity-60'
            : expanded
              ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
              : 'border-dashed border-[var(--studio-border)] bg-[var(--studio-surface)]/70 text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]'
        }`}
      >
        <Plus className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
      <div
        aria-hidden="true"
        className={`h-px flex-1 transition-colors motion-reduce:transition-none ${
          expanded
            ? 'bg-[var(--studio-accent)]/60'
            : 'bg-[var(--studio-border)]/70 group-hover/insert:bg-[var(--studio-border-strong)]'
        }`}
      />
    </div>
  );
}
