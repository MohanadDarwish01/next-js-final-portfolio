'use client';

import { useMemo } from 'react';
import { Maximize, Maximize2, Minimize, Minus, Plus, RotateCcw } from 'lucide-react';
import { Dropdown } from '../../ui';
import { useDashboardLocale } from '../../i18n';
import { CANVAS_ZOOM_PRESETS } from './shared/canvasZoomUtils';

export default function CanvasZoomToolbar({
  toolbarState,
  isFocusMode = false,
  isDragging = false,
  onZoomOut,
  onZoomIn,
  onSelectPercent,
  onFitToWidth,
  onResetZoom,
  onToggleFocusMode,
}) {
  const { isRtl, t } = useDashboardLocale();
  const labels = t.builder.workspace.zoom || {
    zoomIn: isRtl ? 'تكبير' : 'Zoom In',
    zoomOut: isRtl ? 'تصغير' : 'Zoom Out',
    zoomLevel: isRtl ? 'مستوى التكبير' : 'Zoom Level',
    fitToWidth: isRtl ? 'ملاءمة العرض' : 'Fit to Width',
    fitShort: isRtl ? 'ملاءمة' : 'Fit',
    resetZoom: isRtl ? 'إعادة ضبط التكبير' : 'Reset Zoom',
    focusMode: isRtl ? 'وضع التركيز' : 'Focus Mode',
    enterFocusMode: isRtl ? 'تفعيل وضع التركيز' : 'Enter Focus Mode',
    exitFocusMode: isRtl ? 'إنهاء وضع التركيز' : 'Exit Focus Mode',
    focusShort: isRtl ? 'تركيز' : 'Focus',
  };

  const {
    isFit = false,
    displayPercent = 100,
    canZoomOut = true,
    canZoomIn = true,
    canReset = false,
    selectedPreset = '100',
  } = toolbarState || {};

  const options = useMemo(
    () =>
      CANVAS_ZOOM_PRESETS.map((pct) => ({
        value: String(pct),
        label: `${pct}%`,
      })),
    [],
  );

  const FocusIcon = isFocusMode ? Minimize : Maximize;
  const focusTitle = isFocusMode
    ? (labels.exitFocusMode || (isRtl ? 'إنهاء وضع التركيز' : 'Exit Focus Mode'))
    : (labels.enterFocusMode || (isRtl ? 'تفعيل وضع التركيز' : 'Enter Focus Mode'));

  const iconBtnClass =
    'studio-focus-ring flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[var(--studio-text-secondary)] transition-colors hover:border-[var(--studio-border-hover)] hover:bg-[var(--studio-ghost-hover)] hover:text-[var(--studio-text)] disabled:cursor-not-allowed disabled:opacity-35';

  return (
    <div
      role="toolbar"
      aria-label={labels.zoomLevel}
      className={`inline-flex items-center gap-1 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-elevated)]/95 px-2 py-1 shadow-2xl backdrop-blur-xl ${
        isDragging ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      <button
        type="button"
        disabled={!canZoomOut}
        onClick={onZoomOut}
        aria-label={labels.zoomOut}
        title={labels.zoomOut}
        className={iconBtnClass}
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <Dropdown
        value={selectedPreset}
        onChange={(val) => onSelectPercent?.(Number(val))}
        options={options}
        placeholder={`${displayPercent}%`}
        ariaLabel={labels.zoomLevel}
        align="start"
        className={`w-[86px] [&>button]:h-7 [&>button]:rounded-lg [&>button]:border-[var(--studio-border-control)] [&>button]:bg-[var(--studio-surface-input)] [&>button]:px-2 [&>button]:font-mono [&>button]:text-[11px] [&>button]:tabular-nums ${
          isFit ? '[&>button>span]:text-[var(--studio-accent)]' : ''
        }`}
      />

      <button
        type="button"
        disabled={!canZoomIn}
        onClick={onZoomIn}
        aria-label={labels.zoomIn}
        title={labels.zoomIn}
        className={iconBtnClass}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <span
        className="mx-0.5 h-4 w-px shrink-0 bg-[var(--studio-border)]"
        aria-hidden="true"
      />

      <button
        type="button"
        aria-pressed={isFit}
        onClick={onFitToWidth}
        aria-label={labels.fitToWidth}
        title={`${labels.fitToWidth}${isFit ? ` (${displayPercent}%)` : ''}`}
        className={`studio-focus-ring inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2 text-[11px] font-semibold transition-colors ${
          isFit
            ? 'border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
            : 'border-transparent text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-hover)] hover:bg-[var(--studio-ghost-hover)] hover:text-[var(--studio-text)]'
        }`}
      >
        <Maximize2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{labels.fitShort}</span>
      </button>

      <button
        type="button"
        disabled={!canReset}
        onClick={onResetZoom}
        aria-label={labels.resetZoom}
        title={labels.resetZoom}
        className={iconBtnClass}
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {onToggleFocusMode && (
        <>
          <span
            className="mx-0.5 h-4 w-px shrink-0 bg-[var(--studio-border)]"
            aria-hidden="true"
          />

          <button
            type="button"
            aria-pressed={isFocusMode}
            onClick={onToggleFocusMode}
            aria-label={focusTitle}
            title={focusTitle}
            className={`studio-focus-ring inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2 text-[11px] font-semibold transition-colors ${
              isFocusMode
                ? 'border-[var(--studio-border-strong)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                : 'border-transparent text-[var(--studio-text-secondary)] hover:border-[var(--studio-border-hover)] hover:bg-[var(--studio-ghost-hover)] hover:text-[var(--studio-text)]'
            }`}
          >
            <FocusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{labels.focusShort}</span>
          </button>
        </>
      )}
    </div>
  );
}
