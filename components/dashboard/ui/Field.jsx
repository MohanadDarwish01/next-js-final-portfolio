'use client';

import { createContext, forwardRef, useContext, useId } from 'react';
import { ChevronDown } from 'lucide-react';

const FieldContext = createContext(null);

const CONTROL_BASE =
  'w-full rounded-lg border bg-[var(--studio-surface-input)] px-3 text-sm text-[var(--studio-text)] placeholder-[var(--studio-disabled)] transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-50';

const getBorderClass = (hasError) =>
  hasError
    ? 'border-[var(--studio-danger-border-strong)] focus:border-[var(--studio-danger)] focus:ring-2 focus:ring-[var(--studio-focus-danger-ring)]'
    : 'border-[var(--studio-border-control)] hover:border-[var(--studio-border-hover)] focus:border-[var(--studio-border-strong)] focus:ring-2 focus:ring-[var(--studio-focus-accent-ring)]';

export function FieldWrapper({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  className = '',
  children,
}) {
  const generatedId = useId();
  const inputId = htmlFor || generatedId;
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = !error && hint ? `${inputId}-hint` : undefined;
  const describedBy = errorId || hintId || undefined;

  return (
    <FieldContext.Provider
      value={{
        inputId,
        describedBy,
        hasError: Boolean(error),
      }}
    >
      <div className={`space-y-1.5 ${className}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="flex items-center gap-1 text-xs font-semibold text-[var(--studio-text-secondary)]"
          >
            <span>{label}</span>
            {required && (
              <span aria-hidden="true" className="text-[var(--studio-accent)]">
                *
              </span>
            )}
          </label>
        )}
        {children}
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-[var(--studio-danger)]"
          >
            {error}
          </p>
        ) : (
          hint && (
            <p id={hintId} className="text-xs text-[var(--studio-muted)]">
              {hint}
            </p>
          )
        )}
      </div>
    </FieldContext.Provider>
  );
}

function mergeDescribedBy(callerDescribedBy, contextDescribedBy) {
  if (callerDescribedBy && contextDescribedBy) {
    return `${callerDescribedBy} ${contextDescribedBy}`;
  }
  return callerDescribedBy || contextDescribedBy || undefined;
}

export const Input = forwardRef(function Input(
  { id, error = false, className = '', 'aria-describedby': ariaDescribedBy, ...props },
  ref
) {
  const fieldCtx = useContext(FieldContext);
  const resolvedError = Boolean(error || fieldCtx?.hasError);
  const resolvedId = id || fieldCtx?.inputId;
  const resolvedDescribedBy = mergeDescribedBy(ariaDescribedBy, fieldCtx?.describedBy);

  return (
    <input
      {...props}
      ref={ref}
      id={resolvedId}
      aria-invalid={resolvedError || undefined}
      aria-describedby={resolvedDescribedBy}
      className={`${CONTROL_BASE} h-10 ${getBorderClass(resolvedError)} ${className}`}
    />
  );
});

export const Textarea = forwardRef(function Textarea(
  {
    id,
    error = false,
    rows = 4,
    className = '',
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref
) {
  const fieldCtx = useContext(FieldContext);
  const resolvedError = Boolean(error || fieldCtx?.hasError);
  const resolvedId = id || fieldCtx?.inputId;
  const resolvedDescribedBy = mergeDescribedBy(ariaDescribedBy, fieldCtx?.describedBy);

  return (
    <textarea
      {...props}
      ref={ref}
      id={resolvedId}
      rows={rows}
      aria-invalid={resolvedError || undefined}
      aria-describedby={resolvedDescribedBy}
      className={`${CONTROL_BASE} resize-y py-2.5 leading-relaxed ${getBorderClass(
        resolvedError
      )} ${className}`}
    />
  );
});

export const Select = forwardRef(function Select(
  {
    id,
    error = false,
    className = '',
    'aria-describedby': ariaDescribedBy,
    children,
    ...props
  },
  ref
) {
  const fieldCtx = useContext(FieldContext);
  const resolvedError = Boolean(error || fieldCtx?.hasError);
  const resolvedId = id || fieldCtx?.inputId;
  const resolvedDescribedBy = mergeDescribedBy(ariaDescribedBy, fieldCtx?.describedBy);

  return (
    <div className="relative">
      <select
        {...props}
        ref={ref}
        id={resolvedId}
        aria-invalid={resolvedError || undefined}
        aria-describedby={resolvedDescribedBy}
        className={`${CONTROL_BASE} h-10 cursor-pointer appearance-none pe-9 ${getBorderClass(
          resolvedError
        )} ${className}`}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--studio-muted)]"
      />
    </div>
  );
});
