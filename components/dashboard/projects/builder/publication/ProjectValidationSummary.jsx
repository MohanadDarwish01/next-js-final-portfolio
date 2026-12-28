'use client';

import { AlertCircle, ArrowRight } from 'lucide-react';
import { Badge, Button } from '../../../ui';

export default function ProjectValidationSummary({
  summary,
  formError = null,
  onJumpToTarget,
  isRtl = false,
  t,
}) {
  const hasFieldErrors = Boolean(summary && summary.total > 0);
  if (!formError && !hasFieldErrors) return null;

  const copy = t?.builder?.publication?.validation || {};
  const tabLabels = copy.tabs || {};

  const heading = hasFieldErrors
    ? isRtl
      ? `يرجى مراجعة ${summary.total} أخطاء تحقق`
      : `Please review ${summary.total} validation issue${summary.total === 1 ? '' : 's'}`
    : formError;

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--studio-danger-border)] bg-[var(--studio-danger-soft)]/25 px-4 py-2.5 text-xs"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <AlertCircle
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--studio-danger)]"
          aria-hidden="true"
        />
        <div className="min-w-0 space-y-1.5">
          <p className="font-bold text-[var(--studio-text)]">{heading}</p>

          {hasFieldErrors && (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                {Object.entries(summary.byTab)
                  .filter(([, items]) => items.length > 0)
                  .map(([tabKey, items]) => (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() =>
                        onJumpToTarget?.({
                          tab: tabKey === 'other' ? 'project' : tabKey,
                          section: items[0]?.section ?? null,
                          blockId: items[0]?.blockId ?? null,
                        })
                      }
                      className="studio-focus-ring cursor-pointer rounded-full"
                    >
                      <Badge variant="danger" mono>
                        {tabLabels[tabKey] || tabKey}: {items.length}
                      </Badge>
                    </button>
                  ))}
              </div>

              <ul className="max-h-20 space-y-0.5 overflow-y-auto text-[11px] text-[var(--studio-text-secondary)]">
                {summary.entries.slice(0, 4).map((entry) => (
                  <li key={entry.key} className="truncate">
                    <span className="font-mono text-[10px] text-[var(--studio-danger)]">
                      {entry.key}:
                    </span>{' '}
                    {entry.message}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {hasFieldErrors && summary?.firstTarget && (
        <Button
          type="button"
          variant="danger"
          size="sm"
          rightIcon={ArrowRight}
          onClick={() => onJumpToTarget?.(summary.firstTarget)}
          className="[&_svg]:rtl:rotate-180"
        >
          {copy.jumpToError}
        </Button>
      )}
    </div>
  );
}
