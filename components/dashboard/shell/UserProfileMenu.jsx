'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, LogOut, Settings } from 'lucide-react';
import { Badge } from '../ui';

function getInitials(name = '', email = '') {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function UserProfileMenu({
  user,
  isSuperAdmin = false,
  menuAriaLabel,
  settingsLabel,
  signOutLabel,
  signingOutLabel,
  isSigningOut = false,
  onSignOut,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (!menuRef.current) return;
      const items = Array.from(
        menuRef.current.querySelectorAll('[role="menuitem"]:not([disabled])')
      );
      if (!items.length) return;

      const currentIndex = items.indexOf(document.activeElement);

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
        items[next]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
        items[prev]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const roleVariant = isSuperAdmin ? 'info' : 'lime';

  const handleTriggerKeyDown = (e) => {
    if (e.key === 'ArrowDown' && !open) {
      e.preventDefault();
      setOpen(true);
      window.requestAnimationFrame(() => {
        const firstItem = menuRef.current?.querySelector(
          '[role="menuitem"]:not([disabled])'
        );
        firstItem?.focus();
      });
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        aria-label={menuAriaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        className="studio-focus-ring flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)]/70 px-2 text-start transition-colors hover:border-[var(--studio-border-hover)]"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] font-mono text-[10px] font-bold text-[var(--studio-accent)]">
          {getInitials(user?.name, user?.email)}
        </span>
        <span className="hidden max-w-[120px] truncate text-xs font-semibold text-[var(--studio-text)] sm:inline">
          {user?.name || user?.email}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 text-[var(--studio-muted)] transition-transform motion-reduce:transition-none ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={menuAriaLabel}
          className="absolute end-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)] shadow-2xl"
        >
          <div className="border-b border-[var(--studio-border)] px-3.5 py-3">
            <p className="truncate text-xs font-bold text-[var(--studio-text)]">
              {user?.name}
            </p>
            <p
              dir="ltr"
              className="mt-0.5 truncate text-[11px] text-[var(--studio-muted)]"
            >
              {user?.email}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant={roleVariant} mono dot>
                {user?.role}
              </Badge>
              {user?.tenant?.slug && !isSuperAdmin && (
                <span
                  dir="ltr"
                  className="truncate font-mono text-[10px] text-[var(--studio-muted)]"
                >
                  {user.tenant.slug}
                </span>
              )}
            </div>
          </div>

          <div className="p-1.5">
            {!isSuperAdmin && (
              <Link
                href="/dashboard/settings"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="studio-focus-ring flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--studio-text-secondary)] transition-colors hover:bg-[var(--studio-ghost-hover)] hover:text-[var(--studio-text)]"
              >
                <Settings aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{settingsLabel}</span>
              </Link>
            )}

            <button
              type="button"
              role="menuitem"
              disabled={isSigningOut}
              aria-busy={isSigningOut || undefined}
              onClick={() => {
                if (isSigningOut) return;
                setOpen(false);
                onSignOut?.();
              }}
              className="studio-focus-ring flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--studio-danger)] transition-colors hover:bg-[var(--studio-danger-soft)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{isSigningOut ? signingOutLabel : signOutLabel}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
