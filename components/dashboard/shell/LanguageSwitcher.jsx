'use client';

import { Globe } from 'lucide-react';
import { Button } from '../ui';

export default function LanguageSwitcher({ label, onToggle, className = '' }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      leftIcon={Globe}
      onClick={onToggle}
      aria-label={label}
      className={`h-8 border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)]/60 px-2.5 sm:px-3 text-xs text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] ${className}`}
    >
      <span>{label}</span>
    </Button>
  );
}
