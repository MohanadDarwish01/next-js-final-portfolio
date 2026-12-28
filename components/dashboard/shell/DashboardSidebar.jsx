'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PanelLeftClose, PanelLeftOpen, Sparkles } from 'lucide-react';
import { useNavigationGuard } from './NavigationGuardContext';
import { isNavItemActive } from './navConfig';

export default function DashboardSidebar({
  pathname,
  groups = [],
  collapsed = false,
  onToggleCollapse,
  brand,
  consoleLabel,
  navAriaLabel,
  collapseLabel,
  expandLabel,
  user,
  isRtl = false,
}) {
  const [tooltip, setTooltip] = useState(null);
  const { confirmNavigation } = useNavigationGuard();
  const CollapseIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  const showTooltip = (event, label) => {
    if (!collapsed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
      right: window.innerWidth - rect.left + 10,
    });
  };

  const hideTooltip = () => {
    if (tooltip) setTooltip(null);
  };

  return (
    <aside
      className={`hidden shrink-0 flex-col border-e border-[var(--studio-border)] bg-[var(--studio-surface)] transition-[width] duration-200 motion-reduce:transition-none lg:sticky lg:top-0 lg:flex lg:h-screen ${collapsed ? 'w-[72px]' : 'w-60'
        }`}
    >
      {/* Brand Header */}
      <div
        className={`flex h-14 shrink-0 items-center border-b border-[var(--studio-border)] ${collapsed ? 'justify-center px-2' : 'gap-3 px-4'
          }`}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]">
          <Sparkles aria-hidden="true" className="h-4 w-4" />
        </div>

        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight text-[var(--studio-text)]">
              {brand}
            </p>
            <p className="truncate font-mono text-[10px] text-[var(--studio-accent)]/85">
              {consoleLabel}
            </p>
          </div>
        )}
      </div>

      {/* Independently Scrollable Grouped Navigation */}
      <nav
        aria-label={navAriaLabel}
        className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
      >
        {groups.map((group) => (
          <div key={group.id} className="space-y-1">
            {!collapsed && (
              <p className="px-2.5 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
                {group.label}
              </p>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isNavItemActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => confirmNavigation(e, item.href, pathname)}
                  aria-label={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  onMouseEnter={(e) => showTooltip(e, item.label)}
                  onMouseLeave={hideTooltip}
                  onFocus={(e) => showTooltip(e, item.label)}
                  onBlur={hideTooltip}
                  className={`studio-focus-ring relative flex items-center rounded-lg text-sm font-medium transition-colors ${collapsed ? 'h-10 justify-center px-0' : 'h-9 gap-3 px-2.5'
                    } ${active
                      ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                      : 'text-[var(--studio-muted)] hover:bg-[var(--studio-neutral-soft)] hover:text-[var(--studio-text)]'
                    }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-[var(--studio-accent)]"
                    />
                  )}
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  {!collapsed && (
                    <span className="truncate text-[13px]">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Fixed-position Tooltip outside scroll container so it is never clipped */}
      {collapsed && tooltip && (
        <div
          role="tooltip"
          style={{
            top: tooltip.top,
            ...(isRtl ? { right: tooltip.right } : { left: tooltip.left }),
          }}
          className="pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-[var(--studio-border-control)] bg-[var(--studio-surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--studio-text)] shadow-xl"
        >
          {tooltip.label}
        </div>
      )}

      {/* Footer: Collapse Toggle & Compact User Summary */}
      <div className="shrink-0 border-t border-[var(--studio-border)] p-2.5">
        {!collapsed && user?.name && (
          <div className="mb-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]/60 px-2.5 py-2">
            <p className="truncate text-xs font-semibold text-[var(--studio-text)]">
              {user.name}
            </p>
            <p className="truncate font-mono text-[10px] uppercase text-[var(--studio-muted)]">
              {user.role}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setTooltip(null);
            onToggleCollapse?.();
          }}
          aria-expanded={!collapsed}
          aria-label={collapsed ? expandLabel : collapseLabel}
          className={`studio-focus-ring flex h-9 w-full cursor-pointer items-center rounded-lg border border-[var(--studio-border)] bg-transparent text-xs font-medium text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-border-hover)] hover:text-[var(--studio-text)] ${collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
            }`}
        >
          <CollapseIcon
            aria-hidden="true"
            className="h-4 w-4 shrink-0 rtl:-scale-x-100"
          />
          {!collapsed && <span>{collapseLabel}</span>}
        </button>
      </div>
    </aside>
  );
}
