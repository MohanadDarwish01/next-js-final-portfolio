'use client';

import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'border border-transparent bg-[var(--studio-accent)] text-[var(--studio-accent-ink)] font-bold hover:bg-[var(--studio-accent-hover)] disabled:bg-[var(--studio-accent-disabled)] disabled:text-[var(--studio-accent-ink-disabled)]',
  secondary:
    'border border-[var(--studio-border-control)] bg-[var(--studio-surface-elevated)] text-[var(--studio-text)] font-semibold hover:border-[var(--studio-border-hover)] hover:bg-[var(--studio-surface-elevated-hover)] disabled:opacity-50',
  ghost:
    'border border-transparent bg-transparent text-[var(--studio-text-secondary)] font-medium hover:bg-[var(--studio-ghost-hover)] hover:text-[var(--studio-text)] disabled:opacity-40',
  danger:
    'border border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)] text-[var(--studio-danger)] font-semibold hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft-hover)] disabled:opacity-50',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-9 px-4 text-xs sm:text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm gap-2 rounded-xl',
  icon: 'h-9 w-9 p-0 rounded-lg justify-center',
};

export const Button = forwardRef(function Button(
  {
    type = 'button',
    variant = 'secondary',
    size = 'md',
    loading = false,
    disabled = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    className = '',
    onClick,
    children,
    ...props
  },
  ref
) {
  const isDisabled = Boolean(disabled || loading);

  const handleClick = (event) => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={handleClick}
      className={`studio-focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.secondary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    >
      {loading ? (
        <Loader2
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 animate-spin motion-reduce:animate-none"
        />
      ) : (
        LeftIcon && <LeftIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      )}
      {children}
      {!loading && RightIcon && (
        <RightIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      )}
    </button>
  );
});

export default Button;
