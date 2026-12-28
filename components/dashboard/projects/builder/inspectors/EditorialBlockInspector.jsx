'use client';

import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Badge, Button, FieldWrapper, Input, Textarea } from '../../../ui';
import { useDashboardLocale } from '../../../i18n';
import { DEFAULT_BLOCK_LAYOUT, getBlockDefinition } from '../blockRegistry';
import { isValidHexColor } from '../builderValidation';
import BlockLayoutControls from '../shared/BlockLayoutControls';

function toNativeColorPickerHex(hex) {
  if (!isValidHexColor(hex)) return '#a8ff35';
  const clean = hex.trim().slice(1);
  if (clean.length === 3 || clean.length === 4) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`;
  }
  if (clean.length === 6 || clean.length === 8) {
    return `#${clean.slice(0, 6)}`;
  }
  return '#a8ff35';
}

function normalizeSwatch(item) {
  if (typeof item === 'string') {
    return { hex: item, name: '', role: '' };
  }
  return {
    hex: typeof item?.hex === 'string' ? item.hex : '',
    name: typeof item?.name === 'string' ? item.name : '',
    role: typeof item?.role === 'string' ? item.role : '',
  };
}

function normalizeMetric(item) {
  return {
    value:
      item?.value !== undefined && item?.value !== null
        ? String(item.value)
        : '',
    label: typeof item?.label === 'string' ? item.label : '',
  };
}

export default function EditorialBlockInspector({
  block,
  editingLang = 'en',
  disabled = false,
  onContentChange,
  onLayoutChange,
  onAddListItem,
  onUpdateListItem,
  onMoveListItem,
  onRemoveListItem,
}) {
  const { lang, t } = useDashboardLocale();
  const eb = t.builder.editorialBlocks;

  if (!block) return null;

  const def = getBlockDefinition(block.type);
  const fieldMax = (key, fallback) =>
    def?.fields?.find((f) => f.key === key)?.maxLength ?? fallback;

  const localeContent = block.content?.[editingLang] || {};
  const swatches = Array.isArray(localeContent.swatches) ? localeContent.swatches : [];
  const metrics = Array.isArray(localeContent.items) ? localeContent.items : [];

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

      {/* Block-specific Content */}
      {block.type === 'divider' ? (
        <div className="rounded-xl border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-3.5 text-xs text-[var(--studio-muted)]">
          {eb.dividerNote}
        </div>
      ) : (
        <div
          dir={editingLang === 'ar' ? 'rtl' : 'ltr'}
          className="space-y-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-3.5"
        >
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
            {eb.contentLabel} ({editingLang.toUpperCase()})
          </p>

          {/* heading_text */}
          {block.type === 'heading_text' && (
            <>
              <FieldWrapper label={eb.eyebrow}>
                <Input
                  disabled={disabled}
                  maxLength={fieldMax('eyebrow', 80)}
                  value={typeof localeContent.eyebrow === 'string' ? localeContent.eyebrow : ''}
                  onChange={(e) =>
                    onContentChange?.(block.id, editingLang, { eyebrow: e.target.value })
                  }
                  className="h-9 text-xs"
                />
              </FieldWrapper>

              <FieldWrapper label={eb.heading}>
                <Input
                  disabled={disabled}
                  maxLength={fieldMax('heading', 160)}
                  value={typeof localeContent.heading === 'string' ? localeContent.heading : ''}
                  onChange={(e) =>
                    onContentChange?.(block.id, editingLang, { heading: e.target.value })
                  }
                  className="h-9 text-xs"
                />
              </FieldWrapper>

              <FieldWrapper label={eb.body}>
                <Textarea
                  rows={5}
                  disabled={disabled}
                  maxLength={fieldMax('body', 5000)}
                  value={typeof localeContent.body === 'string' ? localeContent.body : ''}
                  onChange={(e) =>
                    onContentChange?.(block.id, editingLang, { body: e.target.value })
                  }
                  className="text-xs"
                />
              </FieldWrapper>
            </>
          )}

          {/* color_palette */}
          {block.type === 'color_palette' && (
            <>
              <FieldWrapper label={eb.heading}>
                <Input
                  disabled={disabled}
                  maxLength={fieldMax('heading', 160)}
                  value={typeof localeContent.heading === 'string' ? localeContent.heading : ''}
                  onChange={(e) =>
                    onContentChange?.(block.id, editingLang, { heading: e.target.value })
                  }
                  className="h-9 text-xs"
                />
              </FieldWrapper>

              <div className="space-y-2 border-t border-[var(--studio-border)] pt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--studio-text-secondary)]">
                    {eb.swatches} ({swatches.length})
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={Plus}
                    disabled={disabled}
                    onClick={() =>
                      onAddListItem?.(block.id, editingLang, 'swatches', {
                        hex: '#a8ff35',
                        name: '',
                        role: '',
                      })
                    }
                  >
                    {eb.addColor}
                  </Button>
                </div>

                {swatches.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[var(--studio-border)] p-3 text-center text-[11px] text-[var(--studio-muted)]">
                    {eb.emptyColors}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {swatches.map((raw, idx) => {
                      const swatch = normalizeSwatch(raw);
                      const validHex = isValidHexColor(swatch.hex);

                      return (
                        <div
                          key={idx}
                          className="space-y-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]/60 p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold text-[var(--studio-muted)]">
                              #{String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0 || disabled}
                                onClick={() =>
                                  onMoveListItem?.(block.id, editingLang, 'swatches', idx, -1)
                                }
                                aria-label={eb.moveColorEarlier}
                                className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:opacity-30"
                              >
                                <ArrowUp className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === swatches.length - 1 || disabled}
                                onClick={() =>
                                  onMoveListItem?.(block.id, editingLang, 'swatches', idx, 1)
                                }
                                aria-label={eb.moveColorLater}
                                className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:opacity-30"
                              >
                                <ArrowDown className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() =>
                                  onRemoveListItem?.(block.id, editingLang, 'swatches', idx)
                                }
                                aria-label={eb.removeColor}
                                className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)] disabled:opacity-30"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <input
                              type="color"
                              disabled={disabled}
                              aria-label={`${eb.colorPicker} #${idx + 1}`}
                              value={toNativeColorPickerHex(swatch.hex)}
                              onChange={(e) =>
                                onUpdateListItem?.(block.id, editingLang, 'swatches', idx, {
                                  hex: e.target.value,
                                })
                              }
                              className="h-8 w-9 shrink-0 cursor-pointer rounded border border-[var(--studio-border-control)] bg-transparent p-0.5 disabled:opacity-40"
                            />
                            <div className="min-w-0 flex-1">
                              <Input
                                dir="ltr"
                                disabled={disabled}
                                aria-label={`${eb.hexLabel} #${idx + 1}`}
                                value={swatch.hex}
                                onChange={(e) =>
                                  onUpdateListItem?.(block.id, editingLang, 'swatches', idx, {
                                    hex: e.target.value.trim(),
                                  })
                                }
                                error={Boolean(swatch.hex) && !validHex}
                                placeholder="#a8ff35"
                                className="h-8 font-mono text-xs"
                              />
                              {Boolean(swatch.hex) && !validHex && (
                                <p role="alert" className="mt-1 text-[11px] text-[var(--studio-danger)]">
                                  {eb.invalidHex}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <Input
                              disabled={disabled}
                              aria-label={`${eb.colorName} #${idx + 1}`}
                              value={swatch.name}
                              onChange={(e) =>
                                onUpdateListItem?.(block.id, editingLang, 'swatches', idx, {
                                  name: e.target.value,
                                })
                              }
                              placeholder={eb.colorName}
                              className="h-8 text-xs"
                            />
                            <Input
                              disabled={disabled}
                              aria-label={`${eb.colorRole} #${idx + 1}`}
                              value={swatch.role}
                              onChange={(e) =>
                                onUpdateListItem?.(block.id, editingLang, 'swatches', idx, {
                                  role: e.target.value,
                                })
                              }
                              placeholder={eb.colorRole}
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* metrics_strip */}
          {block.type === 'metrics_strip' && (
            <>
              <FieldWrapper label={eb.heading}>
                <Input
                  disabled={disabled}
                  maxLength={fieldMax('heading', 160)}
                  value={typeof localeContent.heading === 'string' ? localeContent.heading : ''}
                  onChange={(e) =>
                    onContentChange?.(block.id, editingLang, { heading: e.target.value })
                  }
                  className="h-9 text-xs"
                />
              </FieldWrapper>

              <div className="space-y-2 border-t border-[var(--studio-border)] pt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--studio-text-secondary)]">
                    {eb.metrics} ({metrics.length})
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={Plus}
                    disabled={disabled}
                    onClick={() =>
                      onAddListItem?.(block.id, editingLang, 'items', {
                        value: '',
                        label: '',
                      })
                    }
                  >
                    {eb.addMetric}
                  </Button>
                </div>

                {metrics.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[var(--studio-border)] p-3 text-center text-[11px] text-[var(--studio-muted)]">
                    {eb.emptyMetrics}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {metrics.map((raw, idx) => {
                      const metric = normalizeMetric(raw);

                      return (
                        <div
                          key={idx}
                          className="space-y-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)]/60 p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold text-[var(--studio-muted)]">
                              #{String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0 || disabled}
                                onClick={() =>
                                  onMoveListItem?.(block.id, editingLang, 'items', idx, -1)
                                }
                                aria-label={eb.moveMetricEarlier}
                                className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:opacity-30"
                              >
                                <ArrowUp className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === metrics.length - 1 || disabled}
                                onClick={() =>
                                  onMoveListItem?.(block.id, editingLang, 'items', idx, 1)
                                }
                                aria-label={eb.moveMetricLater}
                                className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-border-strong)] hover:text-[var(--studio-accent)] disabled:opacity-30"
                              >
                                <ArrowDown className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() =>
                                  onRemoveListItem?.(block.id, editingLang, 'items', idx)
                                }
                                aria-label={eb.removeMetric}
                                className="studio-focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[var(--studio-border-control)] text-[var(--studio-muted)] hover:border-[var(--studio-danger-border-strong)] hover:bg-[var(--studio-danger-soft)] hover:text-[var(--studio-danger)] disabled:opacity-30"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <Input
                              dir="ltr"
                              disabled={disabled}
                              aria-label={`${eb.metricValue} #${idx + 1}`}
                              value={metric.value}
                              onChange={(e) =>
                                onUpdateListItem?.(block.id, editingLang, 'items', idx, {
                                  value: e.target.value,
                                })
                              }
                              placeholder={eb.metricValuePlaceholder}
                              className="h-8 font-mono text-xs"
                            />
                            <Input
                              disabled={disabled}
                              aria-label={`${eb.metricLabel} #${idx + 1}`}
                              value={metric.label}
                              onChange={(e) =>
                                onUpdateListItem?.(block.id, editingLang, 'items', idx, {
                                  label: e.target.value,
                                })
                              }
                              placeholder={eb.metricLabel}
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Shared Verified Backend Layout Controls */}
      <BlockLayoutControls
        layout={block.layout}
        defaultLayout={def?.defaultLayout || DEFAULT_BLOCK_LAYOUT}
        supportedLayout={def?.supportedLayout}
        disabled={disabled}
        onChange={(patch) => onLayoutChange?.(block.id, patch)}
      />
    </div>
  );
}
