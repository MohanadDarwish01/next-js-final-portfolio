'use client';

import { FieldWrapper, Input, Select } from '../../../ui';
import { useDashboardLocale } from '../../../i18n';
import { DEFAULT_BLOCK_LAYOUT, LAYOUT_ENUMS } from '../blockRegistry';
import { isValidHexColor } from '../builderValidation';

export default function BlockLayoutControls({
  layout = {},
  defaultLayout = DEFAULT_BLOCK_LAYOUT,
  supportedLayout = ['width', 'align', 'ratio', 'gap', 'bgColor'],
  disabled = false,
  onChange,
}) {
  const { t } = useDashboardLocale();
  const mb = t.builder.mediaBlocks;

  const bgValue = typeof layout?.bgColor === 'string' ? layout.bgColor : '';
  const hasInvalidHex = Boolean(bgValue) && !isValidHexColor(bgValue);

  const has = (key) => supportedLayout.includes(key);

  return (
    <div className="space-y-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-3.5">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--studio-muted)] rtl:font-sans rtl:tracking-normal">
        {mb.layoutSettings}
      </p>

      <div className="grid grid-cols-2 gap-2.5">
        {has('width') && (
          <FieldWrapper label={mb.width}>
            <Select
              disabled={disabled}
              value={layout?.width || defaultLayout.width || 'contained'}
              onChange={(e) => onChange?.({ width: e.target.value })}
              className="h-9 text-xs"
            >
              {LAYOUT_ENUMS.width.map((opt) => (
                <option key={opt} value={opt}>
                  {mb.widthOptions?.[opt] || opt}
                </option>
              ))}
            </Select>
          </FieldWrapper>
        )}

        {has('align') && (
          <FieldWrapper label={mb.align}>
            <Select
              disabled={disabled}
              value={layout?.align || defaultLayout.align || 'center'}
              onChange={(e) => onChange?.({ align: e.target.value })}
              className="h-9 text-xs"
            >
              {LAYOUT_ENUMS.align.map((opt) => (
                <option key={opt} value={opt}>
                  {mb.alignOptions?.[opt] || opt}
                </option>
              ))}
            </Select>
          </FieldWrapper>
        )}

        {has('ratio') && (
          <FieldWrapper label={mb.aspectRatio}>
            <Select
              disabled={disabled}
              value={layout?.ratio || defaultLayout.ratio || '16/9'}
              onChange={(e) => onChange?.({ ratio: e.target.value })}
              className="h-9 text-xs"
            >
              {LAYOUT_ENUMS.ratio.map((opt) => (
                <option key={opt} value={opt}>
                  {mb.ratioOptions?.[opt] || opt}
                </option>
              ))}
            </Select>
          </FieldWrapper>
        )}

        {has('gap') && (
          <FieldWrapper label={mb.gap}>
            <Select
              disabled={disabled}
              value={layout?.gap || defaultLayout.gap || 'md'}
              onChange={(e) => onChange?.({ gap: e.target.value })}
              className="h-9 text-xs"
            >
              {LAYOUT_ENUMS.gap.map((opt) => (
                <option key={opt} value={opt}>
                  {mb.gapOptions?.[opt] || opt}
                </option>
              ))}
            </Select>
          </FieldWrapper>
        )}
      </div>

      {has('bgColor') && (
        <FieldWrapper
          label={mb.bgColor}
          error={hasInvalidHex ? mb.invalidHex : undefined}
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-9 w-9 shrink-0 rounded-lg border border-[var(--studio-border-control)]"
              style={{
                backgroundColor:
                  bgValue && !hasInvalidHex ? bgValue : 'transparent',
              }}
            />
            <Input
              dir="ltr"
              disabled={disabled}
              value={bgValue}
              onChange={(e) =>
                onChange?.({ bgColor: e.target.value.trim() || null })
              }
              placeholder="#101410"
              className="h-9 font-mono text-xs"
            />
          </div>
        </FieldWrapper>
      )}
    </div>
  );
}
