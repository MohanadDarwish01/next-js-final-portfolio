'use client';

import Link from 'next/link';
import { ChevronRight, Menu } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import UserProfileMenu from './UserProfileMenu';

export default function DashboardTopbar({
  breadcrumbs = [],
  breadcrumbAriaLabel,
  openMenuAriaLabel,
  profileMenuAriaLabel,
  onOpenMobileMenu,
  langLabel,
  onToggleLang,
  user,
  isSuperAdmin = false,
  settingsLabel,
  signOutLabel,
  signingOutLabel,
  isSigningOut = false,
  onSignOut,
}) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-[var(--studio-border)] bg-[var(--studio-bg)]/85 px-4 backdrop-blur-xl sm:gap-3 sm:px-6">
      {/* Start: Mobile trigger + Breadcrumbs */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={openMenuAriaLabel}
          className="studio-focus-ring flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)]/60 text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-hover)] hover:text-[var(--studio-text)] lg:hidden"
        >
          <Menu aria-hidden="true" className="h-4 w-4" />
        </button>

        <nav
          aria-label={breadcrumbAriaLabel}
          className="flex min-w-0 items-center gap-1.5 text-sm"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span
                key={`${crumb.href}-${idx}`}
                className="flex min-w-0 items-center gap-1.5"
              >
                {idx > 0 && (
                  <ChevronRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-[var(--studio-muted)] rtl:-scale-x-100"
                  />
                )}
                {isLast ? (
                  <span className="truncate font-bold text-[var(--studio-text)]">
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="studio-focus-ring truncate rounded text-xs font-medium text-[var(--studio-muted)] transition-colors hover:text-[var(--studio-text)]"
                  >
                    {crumb.label}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      {/* End: Language Switcher + Profile Menu */}
      <div className="flex shrink-0 items-center gap-2">
        <LanguageSwitcher label={langLabel} onToggle={onToggleLang} />

        <UserProfileMenu
          user={user}
          isSuperAdmin={isSuperAdmin}
          menuAriaLabel={profileMenuAriaLabel}
          settingsLabel={settingsLabel}
          signOutLabel={signOutLabel}
          signingOutLabel={signingOutLabel}
          isSigningOut={isSigningOut}
          onSignOut={onSignOut}
        />
      </div>
    </header>
  );
}
