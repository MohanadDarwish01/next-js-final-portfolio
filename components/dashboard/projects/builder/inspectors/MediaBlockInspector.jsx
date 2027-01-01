'use client';

import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import {
  AccordionSection,
  Badge,
  Button,
  FieldWrapper,
  Input,
  Textarea,
} from '../../../ui';
import { useDashboardLocale } from '../../../i18n';
import { DEFAULT_BLOCK_LAYOUT, getBlockDefinition } from '../blockRegistry';
import BlockLayoutControls from '../shared/BlockLayoutControls';
import ProjectMediaPicker from '../shared/ProjectMediaPicker';
import SelectedMediaList from '../shared/SelectedMediaList';

export default function MediaBlockInspector({
  block,
  editingLang = 'en',
  gallery = [],
  mediaById = new Map(),
  isNew = false,
  disabled = false,
  onContentChange,
  onLayoutChange,
  onMediaIdsChange,
  onMoveMedia,
  onRemoveMedia,
}) {
  const { lang, isRtl, t } = useDashboardLocale();
  const mb = t.builder.mediaBlocks;
  const [pickerOpen, setPickerOpen] = useState(false);

  if (!block) return null;

  const def = getBlockDefinition(block.type);
  const maxMedia = def?.media?.max ?? 0;
  const mediaMode = maxMedia > 1 ? 'multiple' : 'single';
  const localeContent = block.content?.[editingLang] || {};
  const mediaIds = Array.isArray(block.mediaIds) ? block.mediaIds : [];
  const rawPreview = [
    localeContent.heading,
    localeContent.caption,
    localeContent.body,
    localeContent.alt,
  ]
    .find((v) => typeof v === 'string' && v.trim().length > 0)
    ?.trim();
  const contentPreview = rawPreview
    ? rawPreview.length > 24
      ? `${rawPreview.slice(0, 24)}…`
      : rawPreview
    : isRtl
      ? 'فارغ'
      : 'Empty';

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

      {/* Media Selection */}
      {maxMedia > 0 && (
        <AccordionSection
          title={mb.selectedMedia}
          badge={
            <Badge variant={mediaIds.length >= maxMedia ? 'warning' : 'neutral'} mono>
              {mediaIds.length} / {maxMedia}
            </Badge>
          }
          defaultOpen={true}
        >
          <div className="space-y-2.5">
            <div className="max-h-[320px] space-y-2 overflow-y-auto pe-1">
              <SelectedMediaList
                mediaIds={mediaIds}
                mediaById={mediaById}
                disabled={disabled}
                onMove={(idx, delta) => onMoveMedia?.(block.id, idx, delta)}
                onRemove={(id) => onRemoveMedia?.(block.id, id)}
              />
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={ImagePlus}
              disabled={disabled}
              onClick={() => setPickerOpen(true)}
              className="w-full"
            >
              {mediaIds.length > 0 && mediaMode === 'single'
                ? mb.replaceImage
                : mb.chooseFromGallery}
            </Button>
          </div>
        </AccordionSection>
      )}

      {/* Bilingual Content Fields */}
      <AccordionSection
        title={`${mb.contentLabel} (${editingLang.toUpperCase()})`}
        collapsedBadge={
          <span className="max-w-[140px] truncate text-[11px] font-normal text-[#6B736B]">
            {contentPreview}
          </span>
        }
        defaultOpen={true}
      >
        <div
          dir={editingLang === 'ar' ? 'rtl' : 'ltr'}
          className="space-y-3"
        >
          {(def?.fields || []).map((field) => {
            const val =
              typeof localeContent[field.key] === 'string'
                ? localeContent[field.key]
                : '';
            const label = mb.fields?.[field.key] || field.key;

            return (
              <FieldWrapper key={field.key} label={label}>
                {field.kind === 'textarea' ? (
                  <Textarea
                    rows={4}
                    disabled={disabled}
                    maxLength={field.maxLength}
                    value={val}
                    onChange={(e) =>
                      onContentChange?.(block.id, editingLang, {
                        [field.key]: e.target.value,
                      })
                    }
                    className="text-xs"
                  />
                ) : (
                  <Input
                    disabled={disabled}
                    maxLength={field.maxLength}
                    value={val}
                    onChange={(e) =>
                      onContentChange?.(block.id, editingLang, {
                        [field.key]: e.target.value,
                      })
                    }
                    className="h-9 text-xs"
                  />
                )}
              </FieldWrapper>
            );
          })}
        </div>
      </AccordionSection>

      {/* Verified Backend Layout Controls */}
      <BlockLayoutControls
        layout={block.layout}
        defaultLayout={def?.defaultLayout || DEFAULT_BLOCK_LAYOUT}
        supportedLayout={def?.supportedLayout}
        disabled={disabled}
        onChange={(patch) => onLayoutChange?.(block.id, patch)}
      />

      {pickerOpen && (
        <ProjectMediaPicker
          open={pickerOpen}
          mode={mediaMode}
          maxSelect={maxMedia}
          gallery={gallery}
          initialSelectedIds={mediaIds}
          isNew={isNew}
          onApply={(ids) => onMediaIdsChange?.(block.id, ids, maxMedia)}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}
