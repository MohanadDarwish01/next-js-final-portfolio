'use client';

import { forwardRef } from 'react';

export const FilterPill = forwardRef(function FilterPill(
    { active = false, count = undefined, className = '', children, ...props },
    ref
) {
    return (
        <button
            {...props}
            ref={ref}
            type="button"
            aria-pressed={active}
            className={`studio-focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition-all ${active
                    ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]'
                    : 'border-[var(--studio-border-control)] bg-[var(--studio-neutral-soft)] text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-hover)] hover:text-[var(--studio-text)]'
                } ${className}`}
        >
            <span>{children}</span>
            {count !== undefined && (
                <span
                    dir="ltr"
                    className={`font-mono text-[10px] tabular-nums ${active ? 'text-[var(--studio-accent-ink)]/75' : 'text-[var(--studio-muted)]'
                        }`}
                >
                    {count}
                </span>
            )}
        </button>
    );
});

export default FilterPill;
