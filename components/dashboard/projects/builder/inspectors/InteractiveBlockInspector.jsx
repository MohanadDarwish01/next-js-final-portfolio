'use client';

import { useId } from 'react';
import { ExternalLink, Link2, Sparkles, X } from 'lucide-react';
import { Badge, Button, FieldWrapper, Input } from '../../../ui';
import { useDashboardLocale } from '../../../i18n';
import { getBlockDefinition } from '../blockRegistry';
import BlockLayoutControls from '../shared/BlockLayoutControls';
import { inspectEmbedUrl } from '../shared/embedUtils';

export default function InteractiveBlockInspector({
  block,
  editingLang = 'en',
  disabled = false,
  onContentChange,
  onLayoutChange,
  onEmbedUrlChange,
}) {
  const { lang, isRtl, t } = useDashboardLocale();
  const embedInputId = useId();

  if (!block) return null;

  const def = getBlockDefinition(block.type);
  const copy = t.builder.interactiveBlocks;
  const localeContent = block.content?.[editingLang] || {};
  const embedUrl = typeof block.embedUrl === 'string' ? block.embedUrl : '';
  const info = inspectEmbedUrl(embedUrl, block.type);

  const errorText = info.errorCode
    ? copy.errors?.[info.errorCode] || info.errorCode
    : undefined;

  const providerLabel = info.provider
    ? copy.providers?.[info.provider] || info.provider
    : null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[var(--studio-text)]">
          {def?.label?.[lang] || def?.label?.en || block.type}
        </span>
        <Badge variant="lime" mono>
          {block.type}
        </Badge>
      </div>

      {/* Embed URL Section */}
      <div className="space-y-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={embedInputId}
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal"
          >
            {copy.embedUrlLabel}
          </label>
          {providerLabel && info.valid && (
            <Badge variant={info.providerMismatch ? 'warning' : 'lime'} dot>
              {providerLabel}
            </Badge>
          )}
        </div>

        <FieldWrapper
          error={errorText}
          hint={
            block.type === 'video_embed'
              ? copy.videoHint
              : copy.prototypeHint
          }
        >
          <div className="relative">
            <Link2
              aria-hidden="true"
              className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--studio-muted)]"
            />
            <Input
              id={embedInputId}
              type="url"
              dir="ltr"
              disabled={disabled}
              value={embedUrl}
              maxLength={500}
              onChange={(e) => onEmbedUrlChange?.(block.id, e.target.value)}
              placeholder={
                block.type === 'video_embed'
                  ? 'https://www.youtube.com/watch?v=...'
                  : 'https://www.figma.com/file/...'
              }
              className="h-9 pe-8 ps-8 font-mono text-xs"
            />
            {embedUrl && !disabled && (
              <button
                type="button"
                onClick={() => onEmbedUrlChange?.(block.id, null)}
                aria-label={copy.clearUrl}
                className="studio-focus-ring absolute end-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[var(--studio-muted)] hover:text-[var(--studio-danger)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </FieldWrapper>

        {/* Optional one-click normalization helper (only when compatible with persistence contract) */}
        {info.valid && info.canNormalize && !disabled && (
          <div className="rounded-lg border border-[var(--studio-border-strong)]/40 bg-[var(--studio-accent-soft)]/30 p-2.5 text-[11px]">
            <p className="text-[var(--studio-text-secondary)]">
              {copy.normalizeSuggestion}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={Sparkles}
                onClick={() => onEmbedUrlChange?.(block.id, info.normalizedUrl)}
              >
                {copy.applyNormalized}
              </Button>
            </div>
          </div>
        )}

        {info.valid && !info.isEmpty && info.externalOnly && (
          <p className="rounded-lg border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/30 px-2.5 py-2 text-[11px] text-[var(--studio-warning)]">
            {copy.externalOnlyNotice}
          </p>
        )}

        {info.valid && !info.isEmpty && info.providerMismatch && (
          <p className="rounded-lg border border-[var(--studio-warning-border)] bg-[var(--studio-warning-soft)]/30 px-2.5 py-2 text-[11px] text-[var(--studio-warning)]">
            {copy.providerMismatch}
          </p>
        )}

        {info.valid && !info.isEmpty && (
          <a
            href={embedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--studio-accent)] hover:underline"
          >
            <span>{copy.openExternal}</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Bilingual Content (title, caption) */}
      <div
        dir={editingLang === 'ar' ? 'rtl' : 'ltr'}
        className="space-y-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-3.5"
      >
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
          {editingLang === 'ar' ? copy.contentAr : copy.contentEn}
        </p>

        <FieldWrapper label={copy.title}>
          <Input
            disabled={disabled}
            maxLength={160}
            value={typeof localeContent.title === 'string' ? localeContent.title : ''}
            onChange={(e) =>
              onContentChange?.(block.id, editingLang, { title: e.target.value })
            }
            className="h-9 text-xs"
          />
        </FieldWrapper>

        <FieldWrapper label={copy.caption}>
          <Input
            disabled={disabled}
            maxLength={300}
            value={typeof localeContent.caption === 'string' ? localeContent.caption : ''}
            onChange={(e) =>
              onContentChange?.(block.id, editingLang, { caption: e.target.value })
            }
            className="h-9 text-xs"
          />
        </FieldWrapper>
      </div>

      {/* Shared Verified Backend Layout Controls */}
      <BlockLayoutControls
        layout={block.layout}
        defaultLayout={def?.defaultLayout}
        supportedLayout={def?.supportedLayout}
        disabled={disabled}
        onChange={(patch) => onLayoutChange?.(block.id, patch)}
        isRtl={isRtl}
      />
    </div>
  );
}
