'use client';

import { ArrowLeft, Laptop, Smartphone, Tablet, X } from 'lucide-react';
import { Badge, Button } from '../../../ui';

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', icon: Laptop },
  { id: 'tablet', label: 'Tablet', icon: Tablet },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
];

export default function ProjectPreviewToolbar({
  title = '',
  isNew = false,
  isDirty = false,
  previewLang = 'en',
  onPreviewLangChange,
  viewport = 'desktop',
  onViewportChange,
  onClose,
  closeButtonRef,
  isRtl = false,
  t,
}) {
  const copy = t?.builder?.preview || {};

  const statusBadge = isDirty
    ? {
        variant: 'warning',
        label: copy.unsaved || (isRtl ? 'تغييرات غير محفوظة' : 'Unsaved Changes'),
      }
    : isNew
      ? {
          variant: 'neutral',
          label: copy.unsavedDraft || (isRtl ? 'مسودة جديدة' : 'New Draft'),
        }
      : {
          variant: 'lime',
          label: copy.saved || (isRtl ? 'محفوظ' : 'Saved'),
        };

  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2.5 sm:px-5">
      {/* Start: Back to Editor + Title + Dirty Status */}
      <div className="flex min-w-0 items-center gap-2">
        <Button
          ref={closeButtonRef}
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={ArrowLeft}
          onClick={onClose}
          className="shrink-0 [&_svg]:rtl:rotate-180"
        >
          {copy.backToEditor || (isRtl ? 'العودة للمحرر' : 'Back to Editor')}
        </Button>

        <div className="hidden min-w-0 sm:block">
          <div className="flex items-center gap-2">
            <span className="max-w-[200px] truncate text-xs font-bold text-[var(--studio-text)] lg:max-w-[320px]">
              {copy.title || (isRtl ? 'معاينة المشروع' : 'Project Preview')}
              {title ? `: ${title}` : ''}
            </span>
            <Badge variant={statusBadge.variant} dot>
              {statusBadge.label}
            </Badge>
          </div>
        </div>
      </div>

      {/* Center: Responsive Viewport Switcher (accessible on all screen widths) */}
      <div
        role="group"
        aria-label={copy.viewportLabel || (isRtl ? 'حجم العرض' : 'Preview viewport')}
        className="inline-flex items-center rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] p-0.5"
      >
        {VIEWPORTS.map((vp) => {
          const Icon = vp.icon;
          const active = viewport === vp.id;
          return (
            <button
              key={vp.id}
              type="button"
              aria-label={vp.label}
              aria-pressed={active}
              title={vp.label}
              onClick={() => onViewportChange?.(vp.id)}
              className={`studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors sm:w-8 ${
                active
                  ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                  : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {/* End: Content Language Toggle + Close */}
      <div className="flex shrink-0 items-center gap-2">
        <div
          role="group"
          aria-label={copy.languageLabel || (isRtl ? 'لغة المعاينة' : 'Preview language')}
          className="inline-flex items-center rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] p-0.5"
        >
          {['en', 'ar'].map((loc) => (
            <button
              key={loc}
              type="button"
              aria-pressed={previewLang === loc}
              onClick={() => onPreviewLangChange?.(loc)}
              className={`studio-focus-ring cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors ${
                previewLang === loc
                  ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]'
                  : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
              }`}
            >
              {loc}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={copy.closeAria || (isRtl ? 'إغلاق المعاينة' : 'Close preview')}
          className="studio-focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-hover)] hover:text-[var(--studio-text)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
