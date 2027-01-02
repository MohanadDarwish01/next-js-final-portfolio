'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  ImageOff,
  Lock,
  Trash2,
} from 'lucide-react';
import { Badge } from '../../../ui';
import { resolveDashboardMediaUrl } from '@/lib/dashboard/media/dashboardMediaUrl';
import { STUDIO_DND_MIME } from '../blockMutations';

function formatUsageLabel(usage, copy, isRtl) {
  if (!usage || !usage.inventoryTrusted || usage.status === 'unknown') {
    return copy?.statusUnknown || (isRtl ? 'غير مؤكد' : 'Unverified');
  }
  if (usage.isInUse) {
    if (usage.blockCount > 0) {
      return `${copy?.statusInUse || (isRtl ? 'مستخدم' : 'In Use')} (${usage.blockCount})`;
    }
    if (usage.isThumbnail) {
      return copy?.statusCover || (isRtl ? 'غلاف' : 'Cover');
    }
    return copy?.statusChapter || (isRtl ? 'فصل' : 'Chapter');
  }
  return copy?.statusUnused || (isRtl ? 'غير مستخدم' : 'Unused');
}

export default function MediaAssetCard({
  item,
  usage = null,
  viewMode = 'grid',
  canMoveEarlier = false,
  canMoveLater = false,
  reorderDisabled = false,
  busy = false,
  onMoveEarlier,
  onMoveLater,
  onPreview,
  onDelete,
  isRtl = false,
  t,
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const copy = t?.builder?.media || {};
  const displayUrl = resolveDashboardMediaUrl(item?.url);
  const isBroken = !displayUrl || failedUrl === displayUrl;
  const inUse = Boolean(usage?.isInUse);
  const isProtected = Boolean(inUse || !usage?.canDeleteSafely);
  const badgeVariant = !usage?.inventoryTrusted
    ? 'warning'
    : inUse
      ? 'lime'
      : 'neutral';
  const usageLabel = formatUsageLabel(usage, copy, isRtl);

  const canDrag = Boolean(item?.id) && !busy;

  const handleDragStart = (e) => {
    if (!canDrag) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData(STUDIO_DND_MIME.MEDIA_ID, String(item.id));
    e.dataTransfer.effectAllowed = 'copy';
  };

  if (viewMode === 'table') {
    return (
      <div
        draggable={canDrag}
        onDragStart={handleDragStart}
        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]/50 p-2 ${
          canDrag ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="h-10 w-12 shrink-0 overflow-hidden rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-input)]">
            {isBroken ? (
              <div className="flex h-full w-full items-center justify-center text-[var(--studio-muted)]">
                <ImageOff className="h-3.5 w-3.5 opacity-50" aria-hidden="true" />
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={displayUrl}
                alt={`Media #${item.id}`}
                draggable={false}
                onError={() => setFailedUrl(displayUrl)}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="min-w-0">
            <p dir="ltr" className="font-mono text-[11px] font-bold text-[var(--studio-text)]">
              #{item.id}
            </p>
            <div className="mt-0.5 flex items-center gap-1">
              <Badge variant={badgeVariant} className="px-1.5 py-0 text-[9px]">
                {usageLabel}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            disabled={busy || reorderDisabled || !canMoveEarlier}
            onClick={onMoveEarlier}
            aria-label={copy.moveEarlier || (isRtl ? 'نقل للأعلى' : 'Move earlier')}
            className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={busy || reorderDisabled || !canMoveLater}
            onClick={onMoveLater}
            aria-label={copy.moveLater || (isRtl ? 'نقل للأسفل' : 'Move later')}
            className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowDown className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onPreview}
            aria-label={copy.previewImage || (isRtl ? 'معاينة الصورة' : 'Preview image')}
            className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]"
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onDelete}
            aria-label={
              isProtected
                ? copy.protectedAsset || (isRtl ? 'أصل محمي قيد الاستخدام' : 'Protected asset in use')
                : copy.deleteImage || (isRtl ? 'حذف الصورة' : 'Delete image')
            }
            title={
              isProtected
                ? copy.protectedAsset || (isRtl ? 'أصل محمي قيد الاستخدام' : 'Protected asset in use')
                : copy.deleteImage || (isRtl ? 'حذف الصورة' : 'Delete image')
            }
            className={`studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border disabled:cursor-not-allowed disabled:opacity-30 ${
              isProtected
                ? 'border-[var(--studio-warning-border)] text-[var(--studio-warning)] hover:bg-[var(--studio-warning-soft)]'
                : 'border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)]'
            }`}
          >
            {isProtected ? (
              <Lock className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Trash2 className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      draggable={canDrag}
      onDragStart={handleDragStart}
      className={`flex flex-col overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[var(--studio-bg)]/50 ${
        canDrag ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--studio-surface-input)]">
        {isBroken ? (
          <div className="flex h-full w-full items-center justify-center text-[var(--studio-muted)]">
            <ImageOff className="h-5 w-5 opacity-50" aria-hidden="true" />
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayUrl}
            alt={`Media #${item.id}`}
            draggable={false}
            onError={() => setFailedUrl(displayUrl)}
            className="h-full w-full object-cover"
          />
        )}
        <span
          dir="ltr"
          className="absolute bottom-1.5 start-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white"
        >
          #{item.id}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1 border-t border-[var(--studio-border)] px-2 py-1.5">
        <Badge variant={badgeVariant} className="px-1.5 py-0 text-[9px]">
          {usageLabel}
        </Badge>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            disabled={busy || reorderDisabled || !canMoveEarlier}
            onClick={onMoveEarlier}
            aria-label={copy.moveEarlier || (isRtl ? 'نقل للأعلى' : 'Move earlier')}
            className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[var(--studio-muted)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={busy || reorderDisabled || !canMoveLater}
            onClick={onMoveLater}
            aria-label={copy.moveLater || (isRtl ? 'نقل للأسفل' : 'Move later')}
            className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[var(--studio-muted)] hover:text-[var(--studio-accent)] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowDown className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onPreview}
            aria-label={copy.previewImage || (isRtl ? 'معاينة الصورة' : 'Preview image')}
            className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[var(--studio-muted)] hover:text-[var(--studio-accent)]"
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onDelete}
            aria-label={
              isProtected
                ? copy.protectedAsset || (isRtl ? 'أصل محمي قيد الاستخدام' : 'Protected asset in use')
                : copy.deleteImage || (isRtl ? 'حذف الصورة' : 'Delete image')
            }
            title={
              isProtected
                ? copy.protectedAsset || (isRtl ? 'أصل محمي قيد الاستخدام' : 'Protected asset in use')
                : copy.deleteImage || (isRtl ? 'حذف الصورة' : 'Delete image')
            }
            className={`studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded disabled:cursor-not-allowed disabled:opacity-30 ${
              isProtected
                ? 'text-[var(--studio-warning)] hover:bg-[var(--studio-warning-soft)]'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-danger)]'
            }`}
          >
            {isProtected ? (
              <Lock className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Trash2 className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
