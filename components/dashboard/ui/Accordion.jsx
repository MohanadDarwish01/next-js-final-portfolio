'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Badge } from './Badge';

export function AccordionSection({
  id,
  icon: Icon = null,
  title,
  subtitle = null,
  description = null,
  open,
  isOpen,
  defaultOpen = false,
  onToggle,
  errorCount = 0,
  badge = null,
  collapsedBadge = null,
  className = '',
  children,
}) {
  const generatedId = useId();
  const baseId = id || generatedId;
  const triggerId = `${baseId}-trigger`;
  const panelId = `${baseId}-panel`;

  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const controlledOpen =
    typeof isOpen === 'boolean'
      ? isOpen
      : typeof open === 'boolean'
        ? open
        : null;
  const resolvedOpen =
    controlledOpen !== null ? controlledOpen : internalOpen;

  const resolvedSubtitle = subtitle ?? description;

  const handleToggle = () => {
    const nextOpen = !resolvedOpen;
    if (controlledOpen === null) {
      setInternalOpen(nextOpen);
    }
    onToggle?.(nextOpen);
  };

  return (
    <section
      className={`rounded-xl border transition-colors ${
        errorCount > 0
          ? 'border-rose-500/45 bg-[#0D110D]'
          : resolvedOpen
            ? 'border-[#A8FF35]/50 bg-[#0D110D]'
            : 'border-[#242B24] bg-[#121612] hover:border-[#3A463A]'
      } ${className}`}
    >
      <button
        id={triggerId}
        type="button"
        aria-expanded={resolvedOpen}
        aria-controls={panelId}
        onClick={handleToggle}
        className="studio-focus-ring flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-start transition-colors hover:bg-white/[0.02]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {Icon && (
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                errorCount > 0
                  ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                  : resolvedOpen
                    ? 'border-[#A8FF35]/40 bg-[#A8FF35]/15 text-[#A8FF35]'
                    : 'border-[#242B24] bg-[#141A14] text-[#9CA39C]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <span className="block truncate text-xs font-bold text-white">
              {title}
            </span>
            {resolvedSubtitle && (
              <span className="mt-0.5 block truncate text-[11px] text-[#9CA39C]">
                {resolvedSubtitle}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!resolvedOpen && collapsedBadge}
          {errorCount > 0 && (
            <Badge variant="danger" mono>
              {errorCount}
            </Badge>
          )}
          {badge}
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 transition-transform duration-150 motion-reduce:transition-none ${
              resolvedOpen
                ? 'rotate-180 text-[#A8FF35]'
                : 'text-[#9CA39C]'
            }`}
          />
        </div>
      </button>

      {resolvedOpen && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={triggerId}
          className="border-t border-[#1F261F] px-3.5 py-3.5"
        >
          {children}
        </div>
      )}
    </section>
  );
}

export default AccordionSection;
