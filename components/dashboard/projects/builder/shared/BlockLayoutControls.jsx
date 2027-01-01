'use client';

import { RotateCcw } from 'lucide-react';
import { AccordionSection, FieldWrapper } from '../../../ui';
import ColorPicker from '../../../ui/ColorPicker';
import { useDashboardLocale } from '../../../i18n';
import { DEFAULT_BLOCK_LAYOUT } from '../blockRegistry';
import { isValidHexColor } from '../builderValidation';

const QUICK_SWATCHES = ['#A8FF35', '#242B24', '#101410', '#FFFFFF', '#9CA39C'];

function ActivePill({ isRtl }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#A8FF35]/40 bg-[#A8FF35]/15 px-2 py-0.5 text-[10px] font-bold text-[#A8FF35]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#A8FF35]" aria-hidden="true" />
      <span>{isRtl ? 'نشط' : 'Active'}</span>
    </span>
  );
}

function WidthWireframe({ variant, active }) {
  const accent = active ? 'border-[#A8FF35] bg-[#A8FF35]/20' : 'border-[#3A463A] bg-[#1A211A]';
  return (
    <div className="flex h-9 w-full items-center justify-center rounded-lg border border-[#1F261F] bg-[#090C09] px-2">
      {variant === 'contained' ? (
        <div className="flex h-5 w-full items-center justify-center border-x border-dashed border-[#3A463A] px-2.5">
          <div className={`h-3.5 w-full rounded border ${accent}`} />
        </div>
      ) : (
        <div className={`h-3.5 w-full rounded border ${accent}`} />
      )}
    </div>
  );
}

function AlignWireframe({ variant, active }) {
  const bar = active ? 'bg-[#A8FF35]' : 'bg-[#6B736B]';
  const justify =
    variant === 'start'
      ? 'justify-start'
      : variant === 'end'
        ? 'justify-end'
        : 'justify-center';

  return (
    <div
      className={`relative flex h-8 w-full items-center rounded-lg border border-[#1F261F] bg-[#090C09] px-2 ${justify}`}
    >
      {variant === 'center' && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1 start-1/2 w-px -translate-x-1/2 bg-[#A8FF35]/50"
        />
      )}
      <div className={`relative z-10 h-3.5 w-5 rounded-sm ${bar}`} />
    </div>
  );
}

function GapWireframe({ variant, active }) {
  const block = active ? 'bg-[#A8FF35]' : 'bg-[#6B736B]';
  const gapClass =
    variant === 'sm' ? 'gap-0.5' : variant === 'lg' ? 'gap-2.5' : 'gap-1.5';

  return (
    <div
      className={`flex h-8 w-full items-center justify-center rounded-lg border border-[#1F261F] bg-[#090C09] px-2 ${gapClass}`}
    >
      <span className={`h-4 w-2 rounded-xs ${block}`} />
      <span className={`h-4 w-2 rounded-xs ${block}`} />
      <span className={`h-4 w-2 rounded-xs ${block}`} />
    </div>
  );
}

export default function BlockLayoutControls({
  layout = {},
  defaultLayout = DEFAULT_BLOCK_LAYOUT,
  supportedLayout = ['width', 'align', 'ratio', 'gap', 'bgColor'],
  disabled = false,
  onChange,
}) {
  const { isRtl, t } = useDashboardLocale();
  const mb = t.builder.mediaBlocks;

  const bgValue = typeof layout?.bgColor === 'string' ? layout.bgColor : '';
  const hasInvalidHex = Boolean(bgValue) && !isValidHexColor(bgValue);
  const currentWidth = layout?.width || defaultLayout.width || 'contained';
  const currentAlign = layout?.align || defaultLayout.align || 'center';
  const currentRatio = layout?.ratio || defaultLayout.ratio || '16/9';
  const currentGap = layout?.gap || defaultLayout.gap || 'md';

  const has = (key) => supportedLayout.includes(key);

  const handleReset = () => {
    if (disabled) return;
    const patch = {};
    if (has('width')) patch.width = defaultLayout.width || 'contained';
    if (has('align')) patch.align = defaultLayout.align || 'center';
    if (has('ratio')) patch.ratio = defaultLayout.ratio || '16/9';
    if (has('gap')) patch.gap = defaultLayout.gap || 'md';
    if (has('bgColor')) patch.bgColor = defaultLayout.bgColor ?? null;
    onChange?.(patch);
  };

  const cardClass = (active) =>
    `flex flex-col gap-2 rounded-xl p-2.5 text-start transition-colors cursor-pointer focus:outline-none disabled:cursor-not-allowed disabled:opacity-45 ${active
      ? 'bg-[#121612] border-2 border-[#A8FF35] ring-2 ring-[#A8FF35]/15'
      : 'bg-[#121612] border border-[#242B24] hover:border-[#3A463A]'
    }`;

  const widthOptions = [
    {
      value: 'contained',
      label: mb.widthOptions?.contained || (isRtl ? 'محتوى' : 'Contained'),
      sub: isRtl ? 'عرض محدد · متوسط' : 'Max-width · Centered',
    },
    {
      value: 'full',
      label: mb.widthOptions?.full || (isRtl ? 'كامل' : 'Full Width'),
      sub: isRtl ? '100% من الحافة للحافة' : '100% · Edge-to-edge',
    },
  ];

  const alignOptions = [
    {
      value: 'start',
      label: mb.alignOptions?.start || (isRtl ? 'بداية' : 'Start'),
      sub: isRtl ? 'محاذاة للبداية' : 'Align start',
    },
    {
      value: 'center',
      label: mb.alignOptions?.center || (isRtl ? 'وسط' : 'Center'),
      sub: isRtl ? 'توسيط' : 'Align center',
    },
    {
      value: 'end',
      label: mb.alignOptions?.end || (isRtl ? 'نهاية' : 'End'),
      sub: isRtl ? 'محاذاة للنهاية' : 'Align end',
    },
  ];

  const ratioOptions = [
    { value: '16/9', label: '16:9', shapeClass: 'w-4 h-2.5 border' },
    { value: '4/5', label: '4:5', shapeClass: 'w-2.5 h-3.5 border' },
    { value: '1/1', label: '1:1', shapeClass: 'w-3 h-3 border' },
    {
      value: 'auto',
      label: mb.ratioOptions?.auto || (isRtl ? 'تلقائي' : 'Auto'),
      shapeClass: 'w-4 h-2.5 border border-dashed',
    },
  ];

  const gapOptions = [
    { value: 'sm', label: mb.gapOptions?.sm || (isRtl ? 'صغير' : 'Sm'), sub: '8px' },
    { value: 'md', label: mb.gapOptions?.md || (isRtl ? 'متوسط' : 'Md'), sub: '16px' },
    { value: 'lg', label: mb.gapOptions?.lg || (isRtl ? 'كبير' : 'Lg'), sub: '24px' },
  ];

  const layoutSummaryParts = [];
  if (has('width')) {
    layoutSummaryParts.push(
      currentWidth === 'full'
        ? mb.widthOptions?.full || (isRtl ? 'كامل' : 'Full')
        : mb.widthOptions?.contained || (isRtl ? 'محتوى' : 'Contained')
    );
  }
  if (has('ratio')) {
    layoutSummaryParts.push(
      currentRatio === 'auto'
        ? mb.ratioOptions?.auto || (isRtl ? 'تلقائي' : 'Auto')
        : currentRatio.replace('/', ':')
    );
  }
  const layoutSummary = layoutSummaryParts.join(' · ');

  return (
    <AccordionSection
      title={mb.layoutSettings}
      collapsedBadge={
        layoutSummary ? (
          <span className="max-w-[150px] truncate text-[11px] font-normal text-[#9CA39C]">
            {layoutSummary}
          </span>
        ) : null
      }
      defaultOpen={false}
    >
      <div className="space-y-4">
        {/* Preset Header & Reset */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#242B24] bg-[#141A14] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9CA39C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A8FF35]" aria-hidden="true" />
            <span>VISUAL PRESETS</span>
          </span>

          <button
            type="button"
            disabled={disabled}
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#242B24] bg-[#141A14] px-2.5 py-1.5 text-[11px] font-medium text-[#D1D5D1] transition-colors hover:border-[#A8FF35]/60 hover:text-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{isRtl ? 'إعادة ضبط' : 'Reset'}</span>
          </button>
        </div>

        {/* WIDTH */}
        {has('width') && (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA39C] rtl:tracking-normal">
              {mb.width}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {widthOptions.map((opt) => {
                const active = currentWidth === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => onChange?.({ width: opt.value })}
                    className={cardClass(active)}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="text-xs font-bold text-white">{opt.label}</span>
                      {active && <ActivePill isRtl={isRtl} />}
                    </div>
                    <WidthWireframe variant={opt.value} active={active} />
                    <span className="text-[10px] text-[#9CA39C]">{opt.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ALIGN */}
        {has('align') && (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA39C] rtl:tracking-normal">
              {mb.align}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {alignOptions.map((opt) => {
                const active = currentAlign === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => onChange?.({ align: opt.value })}
                    className={cardClass(active)}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="truncate text-[11px] font-bold text-white">
                        {opt.label}
                      </span>
                      {active && (
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8FF35]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <AlignWireframe variant={opt.value} active={active} />
                    <span className="truncate text-[10px] text-[#9CA39C]">{opt.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ASPECT RATIO */}
        {has('ratio') && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#9CA39C] rtl:tracking-normal">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A8FF35]" aria-hidden="true" />
              <span>{mb.aspectRatio}</span>
            </div>

            <div
              role="group"
              aria-label={mb.aspectRatio}
              className="grid w-full grid-cols-4 overflow-hidden rounded-xl border border-[#242B24] bg-[#090C09]"
            >
              {ratioOptions.map((opt, idx) => {
                const active = currentRatio === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => onChange?.({ ratio: opt.value })}
                    className={`flex h-10 min-w-0 cursor-pointer items-center justify-center gap-1.5 px-2 text-xs transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-45 ${
                      idx > 0 ? 'border-s border-[#242B24]' : ''
                    } ${
                      active
                        ? 'relative z-10 rounded-[10px] border border-[#A8FF35] bg-[#A8FF35]/12 font-bold text-white'
                        : 'font-medium text-[#9CA39C] hover:bg-[#141A14] hover:text-[#E5E9E5]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`shrink-0 rounded-[2px] ${opt.shapeClass} ${
                        active ? 'border-[#A8FF35]' : 'border-[#6B736B]'
                      }`}
                    />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* GAP */}
        {has('gap') && (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA39C] rtl:tracking-normal">
              {mb.gap}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {gapOptions.map((opt) => {
                const active = currentGap === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => onChange?.({ gap: opt.value })}
                    className={cardClass(active)}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-white">
                        {opt.label}
                      </span>
                      {active && (
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A8FF35]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <GapWireframe variant={opt.value} active={active} />
                    <span dir="ltr" className="font-mono text-[10px] text-[#9CA39C]">
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* BACKGROUND COLOR */}
        {has('bgColor') && (
          <FieldWrapper
            label={mb.bgColor}
            error={hasInvalidHex ? mb.invalidHex : undefined}
          >
            <ColorPicker
              value={bgValue || 'transparent'}
              onChange={(next) =>
                onChange?.({
                  bgColor: !next || next === 'transparent' ? null : next,
                })
              }
              swatches={QUICK_SWATCHES}
              allowTransparent={true}
              disabled={disabled}
              isRtl={isRtl}
              align="end"
            />
          </FieldWrapper>
        )}
      </div>
    </AccordionSection>
  );
}
