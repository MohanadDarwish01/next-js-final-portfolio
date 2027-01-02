'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ImageOff,
  Trash2,
} from 'lucide-react';
import { useDashboardLocale } from '../../../i18n';
import { resolveDashboardMediaUrl } from '@/lib/dashboard/media/dashboardMediaUrl';

function MediaThumb({ id, url }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const displayUrl = resolveDashboardMediaUrl(url);
  const isBroken = !displayUrl || failedUrl === displayUrl;

  if (isBroken) {
    return (
      <div className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)] text-[var(--studio-warning)]">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={displayUrl}
      alt={`Media #${id}`}
      onError={() => setFailedUrl(displayUrl)}
      className="h-9 w-12 shrink-0 rounded-md border border-[var(--studio-border)] object-cover"
    />
  );
}

export default function SelectedMediaList({
  mediaIds = [],
  mediaById = new Map(),
  disabled = false,
  onMove,
  onRemove,
}) {
  const { t } = useDashboardLocale();
  const mb = t.builder.mediaBlocks;

  if (!mediaIds.length) return null;

  return (
    <div className="space-y-1.5">
      {mediaIds.map((rawId, idx) => {
        const id = Number(rawId);
        const media = mediaById.get(id) || null;
        const isUnresolved = !media?.url;

        return (
          <div
            key={`${id}-${idx}`}
            className={`flex items-center justify-between gap-2 rounded-lg border p-2 ${
              isUnresolved
                ? 'border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/40'
                : 'border-[var(--studio-border)] bg-[var(--studio-bg)]/60'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <MediaThumb id={id} url={media?.url} />

              <div className="min-w-0">
                <p
                  dir="ltr"
                  className="truncate font-mono text-[11px] font-semibold text-[var(--studio-text)]"
                >
                  #{id}
                </p>
                {isUnresolved && (
                  <p className="flex items-center gap-1 text-[10px] text-[var(--studio-warning)]">
                    <ImageOff className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{mb.missingMedia}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {mediaIds.length > 1 && (
                <>
                  <button
                    type="button"
                    disabled={idx === 0 || disabled}
                    onClick={() => onMove?.(idx, -1)}
                    aria-label={mb.moveEarlier}
                    className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:opacity-30"
                  >
                    <ArrowUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === mediaIds.length - 1 || disabled}
                    onClick={() => onMove?.(idx, 1)}
                    aria-label={mb.moveLater}
                    className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:opacity-30"
                  >
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </>
              )}

              <button
                type="button"
                disabled={disabled}
                onClick={() => onRemove?.(id)}
                aria-label={mb.removeReference}
                title={mb.removeReferenceTitle}
                className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)] disabled:opacity-30"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
