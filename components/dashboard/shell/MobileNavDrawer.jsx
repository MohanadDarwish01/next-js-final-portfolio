'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { LogOut, Sparkles, X } from 'lucide-react';
import { Badge } from '../ui';
import { useNavigationGuard } from './NavigationGuardContext';
import { isNavItemActive } from './navConfig';

export default function MobileNavDrawer({
  open = false,
  onClose,
  pathname,
  groups = [],
  brand,
  consoleLabel,
  drawerAriaLabel,
  closeAriaLabel,
  user,
  isSuperAdmin = false,
  signOutLabel,
  signingOutLabel,
  isSigningOut = false,
  onSignOut,
}) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const { confirmNavigation } = useNavigationGuard();

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const desktopMq = window.matchMedia('(min-width: 1024px)');
    const handleViewportChange = (e) => {
      if (e.matches) {
        onClose?.();
      }
    };
    desktopMq.addEventListener('change', handleViewportChange);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      desktopMq.removeEventListener('change', handleViewportChange);
      window.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={drawerAriaLabel}
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Drawer Panel (RTL-safe via start-0) */}
      <div
        ref={panelRef}
        className="absolute inset-y-0 start-0 flex w-72 max-w-[85vw] flex-col border-e border-[var(--studio-border)] bg-[var(--studio-surface)] shadow-2xl"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--studio-border)] px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]">
              <Sparkles aria-hidden="true" className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[var(--studio-text)]">
                {brand}
              </p>
              <p className="truncate font-mono text-[10px] text-[var(--studio-accent)]/85">
                {consoleLabel}
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={closeAriaLabel}
            className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border)] text-[var(--studio-muted)] hover:border-[var(--studio-border-hover)] hover:text-[var(--studio-text)]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {groups.map((group) => (
            <div key={group.id} className="space-y-1">
              <p className="px-2.5 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
                {group.label}
              </p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isNavItemActive(pathname, item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      if (!confirmNavigation(e, item.href, pathname)) return;
                      onClose?.();
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`studio-focus-ring relative flex h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                        : 'text-[var(--studio-text-secondary)] hover:bg-[var(--studio-neutral-soft)] hover:text-[var(--studio-text)]'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-[var(--studio-accent)]"
                      />
                    )}
                    <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-[var(--studio-border)] p-3.5">
          <div className="mb-3 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]/60 p-3">
            <p className="truncate text-xs font-semibold text-[var(--studio-text)]">
              {user?.name}
            </p>
            <p
              dir="ltr"
              className="truncate text-[11px] text-[var(--studio-muted)]"
            >
              {user?.email}
            </p>
            <Badge variant={isSuperAdmin ? 'info' : 'lime'} mono dot className="mt-2">
              {user?.role}
            </Badge>
          </div>

          <button
            type="button"
            disabled={isSigningOut}
            aria-busy={isSigningOut || undefined}
            onClick={() => {
              if (isSigningOut) return;
              onClose?.();
              onSignOut?.();
            }}
            className="studio-focus-ring flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)] text-xs font-semibold text-[var(--studio-danger)] transition-colors hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{isSigningOut ? signingOutLabel : signOutLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
