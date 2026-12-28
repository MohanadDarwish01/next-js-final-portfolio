'use client';

import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { Badge } from './Badge';

export function AccordionSection({
    id,
    icon: Icon = null,
    title,
    description = null,
    open = false,
    onToggle,
    errorCount = 0,
    badge = null,
    className = '',
    children,
}) {
    const generatedId = useId();
    const baseId = id || generatedId;
    const triggerId = `${baseId}-trigger`;
    const panelId = `${baseId}-panel`;

    return (
        <section
            className={`rounded-xl border bg-[var(--studio-surface-input)] transition-colors ${errorCount > 0
                    ? 'border-[var(--studio-danger-border)]'
                    : open
                        ? 'border-[var(--studio-border-hover)]'
                        : 'border-[var(--studio-border)]'
                } ${className}`}
        >
            <button
                id={triggerId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={onToggle}
                className="studio-focus-ring flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-start transition-colors hover:bg-white/[0.02]"
            >
                <div className="flex min-w-0 items-center gap-2.5">
                    {Icon && (
                        <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${errorCount > 0
                                    ? 'border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)] text-[var(--studio-danger)]'
                                    : open
                                        ? 'border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                                        : 'border-[var(--studio-border)] bg-[var(--studio-surface-elevated)] text-[var(--studio-muted)]'
                                }`}
                        >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                    )}
                    <div className="min-w-0">
                        <span className="block truncate text-xs font-bold text-[var(--studio-text)]">
                            {title}
                        </span>
                        {description && (
                            <span className="mt-0.5 block truncate text-[11px] text-[var(--studio-muted)]">
                                {description}
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    {errorCount > 0 && (
                        <Badge variant="danger" mono>
                            {errorCount}
                        </Badge>
                    )}
                    {badge}
                    <ChevronDown
                        aria-hidden="true"
                        className={`h-4 w-4 text-[var(--studio-muted)] transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-180 text-[var(--studio-accent)]' : ''
                            }`}
                    />
                </div>
            </button>

            {open && (
                <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className="border-t border-[var(--studio-border)] px-3.5 py-3.5"
                >
                    {children}
                </div>
            )}
        </section>
    );
}

export default AccordionSection;
