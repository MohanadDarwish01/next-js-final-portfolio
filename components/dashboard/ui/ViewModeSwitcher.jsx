'use client';

import { LayoutGrid, List } from 'lucide-react';

export function ViewModeSwitcher({
  value = 'grid',
  onChange,
  gridLabel,
  tableLabel,
  className = '',
}) {
  return (
    <div
      className={`inline-flex h-11 shrink-0 items-center rounded-xl border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] p-1 ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange?.('grid')}
        aria-label={gridLabel}
        aria-pressed={value === 'grid'}
        title={gridLabel}
        className={`studio-focus-ring flex h-full w-9 cursor-pointer items-center justify-center rounded-lg transition-colors ${
          value === 'grid'
            ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]'
            : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
        }`}
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onChange?.('table')}
        aria-label={tableLabel}
        aria-pressed={value === 'table'}
        title={tableLabel}
        className={`studio-focus-ring flex h-full w-9 cursor-pointer items-center justify-center rounded-lg transition-colors ${
          value === 'table'
            ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]'
            : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
        }`}
      >
        <List className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export default ViewModeSwitcher;
