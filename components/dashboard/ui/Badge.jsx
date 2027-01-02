'use client';

import { forwardRef } from 'react';

const VARIANT_CLASSES = {
    neutral:
        'border-[var(--studio-border-control)] bg-[var(--studio-neutral-soft)] text-[var(--studio-text-secondary)]',
    lime: 'border-[var(--studio-success-border)] bg-[var(--studio-success-soft)] text-[var(--studio-success)]',
    warning:
        'border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)] text-[var(--studio-warning)]',
    danger:
        'border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)] text-[var(--studio-danger)]',
    info: 'border-[var(--studio-info-border)] bg-[var(--studio-info-soft)] text-[var(--studio-info)]',
};

const DOT_CLASSES = {
    neutral: 'bg-[var(--studio-muted)]',
    lime: 'bg-[var(--studio-success)]',
    warning: 'bg-[var(--studio-warning)]',
    danger: 'bg-[var(--studio-danger)]',
    info: 'bg-[var(--studio-info)]',
};

export const Badge = forwardRef(function Badge(
    {
        variant = 'neutral',
        dot = false,
        mono = false,
        className = '',
        children,
        ...props
    },
    ref
) {
    return (
        <span
            ref={ref}
            className={`inline-flex h-[24px] shrink-0 !items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-tight ${mono ? 'font-mono tracking-wide uppercase rtl:font-sans rtl:tracking-normal' : ''
                } ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral} ${className}`}
            {...props}
        >
            {dot && (
                <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASSES[variant] || DOT_CLASSES.neutral
                        }`}
                />
            )}
            {children}
        </span>
    );
});

export default Badge;
