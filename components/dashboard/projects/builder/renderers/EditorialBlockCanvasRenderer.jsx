'use client';

import { useDashboardLocale } from '../../../i18n';
import { DEFAULT_BLOCK_LAYOUT, getBlockDefinition } from '../blockRegistry';
import { isValidHexColor } from '../builderValidation';
import { getReadableTextColor } from '../shared/themeUtils';

export { getReadableTextColor };

const GAP_PADDING = {
  sm: 'py-2',
  md: 'py-4',
  lg: 'py-7',
};

const ALIGN_CLASS = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
};



export default function EditorialBlockCanvasRenderer({
  block,
  editingLang = 'en',
}) {
  const { t } = useDashboardLocale();
  const eb = t.builder.editorialBlocks;

  const defDefaults = getBlockDefinition(block.type)?.defaultLayout || DEFAULT_BLOCK_LAYOUT;
  const layout = block.layout || {};
  const widthKey = layout.width || defDefaults.width || 'contained';
  const alignKey = layout.align || defDefaults.align || 'start';
  const gapKey = layout.gap || defDefaults.gap || 'md';

  const gapClass = GAP_PADDING[gapKey] || GAP_PADDING.md;
  const alignClass = ALIGN_CLASS[alignKey] || ALIGN_CLASS.start;
  const widthClass = widthKey === 'full' ? 'w-full' : 'mx-auto w-full max-w-3xl';
  const validBg = isValidHexColor(layout.bgColor) ? layout.bgColor.trim() : null;
  const bgFg = validBg ? getReadableTextColor(validBg) : null;
  const bgStyle = validBg ? { backgroundColor: validBg, color: bgFg } : undefined;
  const isLightCustomBg = bgFg === '#080a08';

  const content = block.content?.[editingLang] || block.content?.en || {};
  const isAr = editingLang === 'ar';

  if (block.type === 'heading_text') {
    const hasAnyText = Boolean(content.eyebrow || content.heading || content.body);

    return (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        style={bgStyle}
        className={`rounded-lg ${validBg ? 'px-4' : ''} ${gapClass}`}
      >
        <div className={`@container ${widthClass} space-y-2.5 ${alignClass}`}>
          {!hasAnyText ? (
            <p className={`text-xs italic ${isLightCustomBg ? 'text-zinc-600' : 'text-[var(--studio-muted)]'}`}>
              {eb.emptyHeadingText}
            </p>
          ) : (
            <>
              {content.eyebrow && (
                <p
                  className={`break-words font-mono text-[11px] font-semibold uppercase tracking-[0.18em] rtl:font-sans rtl:tracking-normal ${
                    isLightCustomBg
                      ? 'text-[#2b4d00]'
                      : 'text-[var(--project-accent,var(--studio-accent))]'
                  }`}
                >
                  {content.eyebrow}
                </p>
              )}
              {content.heading && (
                <h4
                  className={`break-words text-xl font-black tracking-tight @md:text-2xl ${
                    isLightCustomBg ? 'text-[#080a08]' : 'text-[var(--studio-text)]'
                  }`}
                >
                  {content.heading}
                </h4>
              )}
              {content.body && (
                <p
                  className={`whitespace-pre-line break-words text-sm leading-relaxed ${
                    isLightCustomBg ? 'text-zinc-800' : 'text-[var(--studio-text-secondary)]'
                  }`}
                >
                  {content.body}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  if (block.type === 'color_palette') {
    const swatches = Array.isArray(content.swatches) ? content.swatches : [];

    return (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        style={bgStyle}
        className={`rounded-lg ${validBg ? 'px-4' : ''} ${gapClass}`}
      >
        <div className={`@container ${widthClass} space-y-3`}>
          {content.heading && (
            <h4
              className={`break-words text-sm font-bold ${alignClass} ${
                isLightCustomBg ? 'text-[#080a08]' : 'text-[var(--studio-text)]'
              }`}
            >
              {content.heading}
            </h4>
          )}

          {swatches.length === 0 ? (
            <p
              className={`rounded-lg border border-dashed p-4 text-center text-xs ${
                isLightCustomBg
                  ? 'border-black/20 text-zinc-700'
                  : 'border-[var(--studio-border)] text-[var(--studio-muted)]'
              }`}
            >
              {eb.emptyPaletteCanvas}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2 @lg:grid-cols-3">
              {swatches.map((raw, idx) => {
                const hex = typeof raw === 'string' ? raw : raw?.hex || '';
                const name = typeof raw === 'object' && raw ? raw.name || '' : '';
                const role = typeof raw === 'object' && raw ? raw.role || '' : '';
                const isHexValid = isValidHexColor(hex);
                const fg = isHexValid ? getReadableTextColor(hex) : '#ffffff';

                return (
                  <div
                    key={`${hex}-${idx}`}
                    className="overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)]"
                  >
                    <div
                      className="flex h-20 items-end justify-between p-3"
                      style={{
                        backgroundColor: isHexValid ? hex : '#161b16',
                        color: fg,
                      }}
                    >
                      <span dir="ltr" className="font-mono text-xs font-bold">
                        {hex || '—'}
                      </span>
                    </div>
                    {(name || role) && (
                      <div className="px-3 py-2">
                        {name && (
                          <p className="break-words text-xs font-semibold text-[var(--studio-text)]">
                            {name}
                          </p>
                        )}
                        {role && (
                          <p className="break-words text-[11px] text-[var(--studio-muted)]">
                            {role}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (block.type === 'metrics_strip') {
    const items = Array.isArray(content.items) ? content.items : [];

    return (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        style={bgStyle}
        className={`rounded-lg ${validBg ? 'px-4' : ''} ${gapClass}`}
      >
        <div className={`@container ${widthClass} space-y-3`}>
          {content.heading && (
            <h4
              className={`break-words text-sm font-bold ${alignClass} ${
                isLightCustomBg ? 'text-[#080a08]' : 'text-[var(--studio-text)]'
              }`}
            >
              {content.heading}
            </h4>
          )}

          {items.length === 0 ? (
            <p
              className={`rounded-lg border border-dashed p-4 text-center text-xs ${
                isLightCustomBg
                  ? 'border-black/20 text-zinc-700'
                  : 'border-[var(--studio-border)] text-[var(--studio-muted)]'
              }`}
            >
              {eb.emptyMetricsCanvas}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface-input)] p-4 @sm:grid-cols-2 @lg:grid-cols-3">
              {items.map((item, idx) => {
                const hasVal =
                  item?.value !== undefined &&
                  item?.value !== null &&
                  item?.value !== '';
                return (
                  <div key={idx} className={`min-w-0 space-y-1 ${alignClass}`}>
                    <p
                      dir="ltr"
                      className={`break-words font-mono text-2xl font-black tracking-tight tabular-nums ${
                        isLightCustomBg
                          ? 'text-[#2b4d00]'
                          : 'text-[var(--project-accent,var(--studio-accent))]'
                      }`}
                    >
                      {hasVal ? String(item.value) : '—'}
                    </p>
                    <p className="break-words text-xs text-[var(--studio-muted)]">
                      {item?.label || ''}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (block.type === 'divider') {
    return (
      <div
        style={bgStyle}
        className={`rounded-lg ${validBg ? 'px-4' : ''} ${gapClass}`}
      >
        <div className={widthClass}>
          <hr
            style={
              !isLightCustomBg
                ? {
                    borderColor:
                      'color-mix(in srgb, var(--project-accent, var(--studio-accent)) 32%, transparent)',
                  }
                : undefined
            }
            className={`border-t ${
              isLightCustomBg ? 'border-black/25' : ''
            }`}
          />
        </div>
      </div>
    );
  }

  return null;
}
