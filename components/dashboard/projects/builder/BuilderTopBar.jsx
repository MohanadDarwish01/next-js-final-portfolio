'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Eye,
  Keyboard,
  Laptop,
  Layers,
  PanelLeft,
  PanelRight,
  Redo2,
  Save,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  Undo2,
} from 'lucide-react';
import { Badge, Button } from '../../ui';
import { useDashboardLocale } from '../../i18n';
import ProjectSaveStatus from './publication/ProjectSaveStatus';

const VIEWPORTS = [
  { id: 'desktop', icon: Laptop },
  { id: 'tablet', icon: Tablet },
  { id: 'mobile', icon: Smartphone },
];

export default function BuilderTopBar({
  title,
  isNew = false,
  isPublished = false,
  publicationStatus = null,
  saveStatus = 'all_saved',
  isSaving = false,
  editingLang = 'en',
  onEditingLangChange,
  viewport = 'desktop',
  onViewportChange,
  libraryOpen = true,
  inspectorOpen = true,
  mobilePanel = 'canvas',
  previewOpen = false,
  onToggleLibrary,
  onToggleInspector,
  onPreviewClick,
  onShortcutsClick,
  canUndo = false,
  canRedo = false,
  historyDisabled = false,
  onUndo,
  onRedo,
  onCancelClick,
  onBackClick,
  onSaveDraft,
  onPublish,
  onOpenPublish,
  onSaveChanges,
  onOpenUnpublish,
}) {
  const { isRtl, t } = useDashboardLocale();
  const ws = t.builder.workspace;
  const pubLabels = t.builder.publication?.pubStatus || {};
  const resolvedPubStatus =
    publicationStatus || (isNew ? 'new' : isPublished ? 'published' : 'draft');
  const pubVariant =
    resolvedPubStatus === 'published' ? 'lime' : 'neutral';

  const mobileLibraryActive = !previewOpen && mobilePanel === 'blocks';
  const mobileInspectorActive = !previewOpen && mobilePanel === 'inspector';
  const mobileIconBtnClass = (active = false) =>
    `studio-focus-ring flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${active
      ? 'border-[#A8FF35] bg-[#A8FF35]/15 text-[#A8FF35]'
      : 'border-[#242B24] bg-[#141A14] text-[#9CA39C] hover:border-[#3A443A] hover:text-white'
    }`;

  return (
    <header className="flex shrink-0 flex-col gap-2 border-b border-[#242B24] bg-[#0D110D] px-3 py-2 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:rounded-xl lg:border lg:border-[var(--studio-border)] lg:bg-[var(--studio-surface)] lg:px-4 lg:py-2.5">
      {/* Row 1 (mobile) / Start (desktop): Project Title + Draft/Published Pill + Save Status */}
      <div className="flex min-w-0 items-center justify-between gap-2 lg:flex-initial lg:justify-start lg:gap-2.5">
        <h1
          title={title || ws.untitledProject}
          className="min-w-0 flex-1 truncate text-xs font-bold text-[var(--studio-text)] sm:text-sm lg:flex-initial lg:max-w-[240px]"
        >
          {title || ws.untitledProject}
        </h1>

        <div className="flex h-6 shrink-0 flex-nowrap items-center gap-1.5">
          <Badge
            variant={pubVariant}
            dot
            className="!h-6 !py-0 !leading-none"
          >
            {pubLabels[resolvedPubStatus] ||
              (resolvedPubStatus === 'published'
                ? ws.published
                : ws.draft)}
          </Badge>

          <div className="flex h-6 shrink-0 items-center justify-center">
            <ProjectSaveStatus status={saveStatus} t={t} />
          </div>
        </div>
      </div>

      {/* Row 2 (< lg): Essential Mobile Builder Commands */}
      <div className="flex min-w-0 items-center justify-between gap-1 sm:justify-start sm:gap-2 lg:hidden">
        {/* 1. Block Library */}
        <button
          type="button"
          onClick={onToggleLibrary}
          aria-pressed={mobileLibraryActive}
          aria-label={ws.libraryTitle}
          title={ws.libraryTitle}
          className={mobileIconBtnClass(mobileLibraryActive)}
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
        </button>

        <span className="h-5 w-px shrink-0 bg-[#242B24]" aria-hidden="true" />

        {/* 2 & 3. Undo / Redo */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            disabled={historyDisabled || !canUndo}
            onClick={onUndo}
            aria-label={isRtl ? 'تراجع' : 'Undo'}
            title={isRtl ? 'تراجع (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
            className={mobileIconBtnClass(false)}
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={historyDisabled || !canRedo}
            onClick={onRedo}
            aria-label={isRtl ? 'إعادة' : 'Redo'}
            title={isRtl ? 'إعادة (Ctrl+Y)' : 'Redo (Ctrl+Y)'}
            className={mobileIconBtnClass(false)}
          >
            <Redo2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <span className="h-5 w-px shrink-0 bg-[#242B24]" aria-hidden="true" />

        {/* 4. EN / AR Content Language Switcher */}
        <div
          role="group"
          aria-label={isRtl ? 'لغة المحتوى' : 'Content language'}
          className="flex shrink-0 items-center rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] p-0.5"
        >
          {['en', 'ar'].map((loc) => (
            <button
              key={loc}
              type="button"
              aria-pressed={editingLang === loc}
              title={loc === 'en' ? 'English' : 'العربية'}
              onClick={() => onEditingLangChange?.(loc)}
              className={`studio-focus-ring cursor-pointer rounded-md px-2 py-1 font-mono text-[10px] font-bold uppercase transition-colors ${editingLang === loc
                ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
                }`}
            >
              {loc}
            </button>
          ))}
        </div>

        <span className="h-5 w-px shrink-0 bg-[#242B24]" aria-hidden="true" />

        {/* 5. Preview & 6. Inspector */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onPreviewClick}
            aria-pressed={previewOpen}
            aria-label={isRtl ? 'معاينة' : 'Preview'}
            title={isRtl ? 'معاينة' : 'Preview'}
            className={mobileIconBtnClass(previewOpen)}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleInspector}
            aria-pressed={mobileInspectorActive}
            aria-label={ws.inspectorTitle}
            title={ws.inspectorTitle}
            className={mobileIconBtnClass(mobileInspectorActive)}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Desktop Center: Left Rail Toggle + EN/AR + Desktop-Only Controls */}
      <div className="hidden shrink-0 items-center gap-2 lg:flex lg:w-auto">
        {/* Desktop Block Library Toggle (hidden < lg) */}
        <div className="hidden shrink-0 lg:inline-flex">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleLibrary}
            aria-expanded={libraryOpen}
            aria-label={ws.toggleLibrary}
            title={ws.libraryTitle}
            className={`h-8 w-8 border ${libraryOpen
              ? 'border-[var(--studio-border-strong)] text-[var(--studio-accent)]'
              : 'border-[var(--studio-border)]'
              }`}
          >
            <PanelLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>


        {/* EN / AR Content Editing Toggle (visible on all viewports) */}
        <div
          role="group"
          aria-label="Content language"
          className="hidden lg:inline-flex items-center rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] p-0.5"
        >
          {['en', 'ar'].map((loc) => (
            <button
              key={loc}
              type="button"
              aria-pressed={editingLang === loc}
              onClick={() => onEditingLangChange?.(loc)}
              className={`studio-focus-ring cursor-pointer rounded-md px-2 py-1 font-mono text-[10px] font-bold uppercase transition-colors lg:px-2.5 lg:text-[11px] ${editingLang === loc
                ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
                }`}
            >
              {loc}
            </button>
          ))}
        </div>

        {/* 1. Device Switcher (hidden < lg) */}
        <div
          role="group"
          aria-label="Canvas width"
          className="hidden items-center rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] p-0.5 lg:inline-flex"
        >
          {VIEWPORTS.map((vp) => {
            const Icon = vp.icon;
            const active = viewport === vp.id;
            const label = ws.viewports[vp.id];
            return (
              <button
                key={vp.id}
                type="button"
                aria-label={label}
                aria-pressed={active}
                title={label}
                onClick={() => onViewportChange?.(vp.id)}
                className={`studio-focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors ${active
                  ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent)]'
                  : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
                  }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {/* 2. Preview Button (hidden < lg) */}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={Eye}
          onClick={onPreviewClick}
          className="!hidden h-8 lg:!inline-flex"
        >
          {isRtl ? 'معاينة' : 'Preview'}
        </Button>

        {/* 3 & 4. Divider + Undo/Redo + Keyboard Shortcuts (hidden < lg) */}
        {(onUndo || onRedo || onShortcutsClick) && (
          <>
            <span className="mx-1 hidden h-5 w-px bg-[#242B24] lg:block" aria-hidden="true" />
            {onUndo && (
              <button
                type="button"
                disabled={historyDisabled || !canUndo}
                onClick={onUndo}
                title={isRtl ? 'تراجع (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
                aria-label={isRtl ? 'تراجع' : 'Undo'}
                className="studio-focus-ring hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35] disabled:cursor-not-allowed disabled:opacity-35 lg:flex"
              >
                <Undo2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {onRedo && (
              <button
                type="button"
                disabled={historyDisabled || !canRedo}
                onClick={onRedo}
                title={isRtl ? 'إعادة (Ctrl+Y)' : 'Redo (Ctrl+Y)'}
                aria-label={isRtl ? 'إعادة' : 'Redo'}
                className="studio-focus-ring hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35] disabled:cursor-not-allowed disabled:opacity-35 lg:flex"
              >
                <Redo2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            {onShortcutsClick && (
              <button
                type="button"
                onClick={onShortcutsClick}
                title={isRtl ? 'الاختصارات (?)' : 'Shortcuts (?)'}
                aria-label={isRtl ? 'الاختصارات (?)' : 'Shortcuts (?)'}
                className="studio-focus-ring hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#242B24] bg-[#141A14] text-[#9CA39C] transition-colors hover:border-[#A8FF35] hover:text-[#A8FF35] lg:flex"
              >
                <Keyboard className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </>
        )}

        {/* 5. Right Inspector Toggle (hidden < lg) */}

        <div className="hidden shrink-0 lg:inline-flex">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleInspector}
            aria-expanded={inspectorOpen}
            aria-label={ws.toggleInspector}
            title={ws.inspectorTitle}
            className={`h-8 w-8 border ${inspectorOpen
              ? 'border-[var(--studio-border-strong)] text-[var(--studio-accent)]'
              : 'border-[var(--studio-border)]'
              }`}
          >
            <PanelRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* End: Publication-Safe Actions (desktop >= lg; mobile/tablet uses bottom action strip) */}
      <div className="hidden shrink-0 items-center gap-2 lg:flex">
        {onCancelClick && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={onCancelClick}
              className="h-9 gap-1.5 px-3 text-[#9CA39C] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <span>{isRtl ? 'إلغاء' : 'Cancel'}</span>
            </Button>
            <span className="mx-1 h-5 w-px shrink-0 bg-[#242B24]" aria-hidden="true" />
          </>
        )}
        {isNew ? (
          <Button
            data-builder-primary-action
            variant="primary"
            size="sm"
            leftIcon={Save}
            loading={isSaving}
            onClick={onSaveDraft}
          >
            {t.builder.saveDraft}
          </Button>
        ) : resolvedPubStatus === 'published' ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={onOpenUnpublish}
              className="border border-[var(--studio-border)] hover:border-amber-400/40 hover:text-amber-300"
            >
              {t.builder.unpublish}
            </Button>
            <Button
              data-builder-primary-action
              variant="primary"
              size="sm"
              leftIcon={Save}
              loading={isSaving}
              onClick={onSaveChanges}
            >
              {t.builder.saveChanges}
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={isSaving}
              onClick={onSaveDraft}
            >
              {t.builder.saveDraft}
            </Button>
            <Button
              data-builder-primary-action
              variant="primary"
              size="sm"
              leftIcon={Save}
              loading={isSaving}
              onClick={onOpenPublish || onPublish}
            >
              {t.builder.publish}
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
