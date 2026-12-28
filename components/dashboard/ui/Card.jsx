'use client';

import { forwardRef } from 'react';

export const Card = forwardRef(function Card(
  { className = '', children, ...props },
  ref
) {
  return (
    <div ref={ref} className={`studio-card ${className}`} {...props}>
      {children}
    </div>
  );
});

export const CardHeader = forwardRef(function CardHeader(
  { className = '', children, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={`flex flex-wrap items-start justify-between gap-3 border-b border-[var(--studio-border)] px-5 py-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});

export const CardTitle = forwardRef(function CardTitle(
  { className = '', children, ...props },
  ref
) {
  return (
    <h3
      ref={ref}
      className={`text-[15px] font-bold tracking-tight text-[var(--studio-text)] ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
});

export const CardDescription = forwardRef(function CardDescription(
  { className = '', children, ...props },
  ref
) {
  return (
    <p
      ref={ref}
      className={`mt-0.5 text-xs leading-relaxed text-[var(--studio-muted)] ${className}`}
      {...props}
    >
      {children}
    </p>
  );
});

export const CardContent = forwardRef(function CardContent(
  { className = '', children, ...props },
  ref
) {
  return (
    <div ref={ref} className={`p-5 ${className}`} {...props}>
      {children}
    </div>
  );
});

export const CardFooter = forwardRef(function CardFooter(
  { className = '', children, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={`flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--studio-border)] bg-[var(--studio-surface-input)]/60 px-5 py-3.5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
});
