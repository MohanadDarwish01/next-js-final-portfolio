'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Eye,
  Laptop,
  PanelLeft,
  PanelRight,
  Save,
  Smartphone,
  Tablet,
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
  onToggleLibrary,
  onToggleInspector,
  onPreviewClick,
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

  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2.5 sm:px-4">
      {/* Start: Back + Title + Status */}
      <div className="flex min-w-0 items-center gap-2.5">
        <Link
          href="/dashboard/projects"
          onClick={onBackClick}
          aria-label={ws.backToProjects}
          className="studio-focus-ring flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] text-[var(--studio-text-secondary)] transition-colors hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)]"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </Link>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h1 className="max-w-[150px] truncate text-sm font-bold text-[var(--studio-text)] sm:max-w-[260px]">
              {title || ws.untitledProject}
            </h1>
            <Badge variant={pubVariant} dot>
              {pubLabels[resolvedPubStatus] ||
                (resolvedPubStatus === 'published' ? ws.published : ws.draft)}
            </Badge>
            <ProjectSaveStatus status={saveStatus} t={t} />
          </div>
        </div>
      </div>

      {/* Center: Panel Toggles + Content Locale + Viewport Controls */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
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


        {/* EN / AR Content Editing Toggle */}
        <div
          role="group"
          aria-label="Content language"
          className="inline-flex items-center rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] p-0.5"
        >
          {['en', 'ar'].map((loc) => (
            <button
              key={loc}
              type="button"
              aria-pressed={editingLang === loc}
              onClick={() => onEditingLangChange?.(loc)}
              className={`studio-focus-ring cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors ${editingLang === loc
                  ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-ink)]'
                  : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
                }`}
            >
              {loc}
            </button>
          ))}
        </div>

        {/* Structural Viewport Width Switcher */}
        <div
          role="group"
          aria-label="Canvas width"
          className="hidden items-center rounded-lg border border-[var(--studio-border-control)] bg-[var(--studio-surface-input)] p-0.5 sm:inline-flex"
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

        <Button
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={Eye}
          onClick={onPreviewClick}
        >
          {isRtl ? 'معاينة' : 'Preview'}
        </Button>
      </div>

      {/* End: Publication-Safe Actions */}
      <div className="flex shrink-0 items-center gap-2">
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
