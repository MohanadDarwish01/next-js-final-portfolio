'use client';

import { useState } from 'react';
import { RotateCcw, Type } from 'lucide-react';

const WEIGHT_LABELS = {
    100: 'Thin',
    200: 'ExtraLight',
    300: 'Light',
    400: 'Regular',
    500: 'Medium',
    600: 'SemiBold',
    700: 'Bold',
    800: 'ExtraBold',
    900: 'Black',
};

const DEFAULT_WEIGHTS = [400, 500, 600, 700, 900];

export function TypographyBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        showControls = true,
        showWeightScale = true,
        defaultSize = 44,
    } = ui;

    const {
        eyebrow,
        heading,
        description,
        defaultText,
        fonts = [],
    } = content;

    const fallbackText =
        defaultText ||
        (isRtl
            ? 'نصمم واجهات رقمية سريعة وواضحة.'
            : 'Crafting sharp digital interfaces with precision.');

    const [activeIndex, setActiveIndex] = useState(0);
    const [previewText, setPreviewText] = useState(fallbackText);
    const [fontSize, setFontSize] = useState(defaultSize);
    const [lineHeight, setLineHeight] = useState(1.15);
    const [letterSpacing, setLetterSpacing] = useState(-0.02);

    if (!Array.isArray(fonts) || fonts.length === 0) return null;

    const activeFont = fonts[activeIndex] || fonts[0];
    const weights =
        Array.isArray(activeFont.weights) && activeFont.weights.length > 0
            ? activeFont.weights
            : DEFAULT_WEIGHTS;

    const handleReset = () => {
        setPreviewText(fallbackText);
        setFontSize(defaultSize);
        setLineHeight(1.15);
        setLetterSpacing(-0.02);
    };

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            {(eyebrow || heading || description) && (
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="max-w-2xl">
                        {eyebrow && (
                            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                                {eyebrow}
                            </p>
                        )}
                        {heading && (
                            <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-4xl">
                                {heading}
                            </h2>
                        )}
                        {description && (
                            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                                {description}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-[#101410] px-4 font-mono text-[11px] font-semibold text-zinc-300 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a] rtl:font-sans"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{isRtl ? 'إعادة ضبط' : 'Reset'}</span>
                    </button>
                </div>
            )}

            {/* Specimen Card */}
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#101410]/90 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.9)]">
                {/* Font Pairing Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#141914] p-3 sm:px-5">
                    <div className="flex flex-wrap items-center gap-2">
                        {fonts.map((font, idx) => {
                            const isActive = idx === activeIndex;
                            return (
                                <button
                                    key={`${font.role || font.name}-${idx}`}
                                    type="button"
                                    onClick={() => setActiveIndex(idx)}
                                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${isActive
                                            ? 'border-[#b6f04a]/50 bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_16px_-4px_rgba(182,240,74,0.55)]'
                                            : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                                        }`}
                                >
                                    <span className="font-mono text-[10px] uppercase opacity-75">
                                        {font.role || `Font ${idx + 1}`}
                                    </span>
                                    <span>{font.name}</span>
                                </button>
                            );
                        })}
                    </div>

                    {activeFont.source && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0a0c0a]/70 px-3 py-1 font-mono text-[11px] text-zinc-400">
                            <Type className="h-3.5 w-3.5 text-[#b6f04a]" />
                            <span>{activeFont.source}</span>
                        </span>
                    )}
                </div>

                {/* Live Interactive Controls */}
                {showControls && (
                    <div className="grid grid-cols-1 gap-4 border-b border-white/10 bg-[#0d100d] px-5 py-4 sm:grid-cols-3">
                        <label className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                                <span>{isRtl ? 'الحجم' : 'Size'}</span>
                                <span className="text-[#b6f04a] tabular-nums">{fontSize}px</span>
                            </div>
                            <input
                                type="range"
                                min={18}
                                max={84}
                                value={fontSize}
                                onChange={(e) => setFontSize(Number(e.target.value))}
                                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#b6f04a]"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                                <span>{isRtl ? 'ارتفاع السطر' : 'Line Height'}</span>
                                <span className="text-[#b6f04a] tabular-nums">{lineHeight.toFixed(2)}</span>
                            </div>
                            <input
                                type="range"
                                min={0.9}
                                max={2}
                                step={0.05}
                                value={lineHeight}
                                onChange={(e) => setLineHeight(Number(e.target.value))}
                                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#b6f04a]"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                                <span>{isRtl ? 'تباعد الحروف' : 'Tracking'}</span>
                                <span className="text-[#b6f04a] tabular-nums">
                                    {letterSpacing.toFixed(2)}em
                                </span>
                            </div>
                            <input
                                type="range"
                                min={-0.06}
                                max={0.18}
                                step={0.01}
                                value={letterSpacing}
                                onChange={(e) => setLetterSpacing(Number(e.target.value))}
                                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#b6f04a]"
                            />
                        </label>
                    </div>
                )}

                {/* Editable Live Preview Box */}
                <div className="relative p-5 sm:p-8">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase rtl:font-sans rtl:tracking-normal">
                            {isRtl ? 'اكتب لتجربة الخط مباشرة' : 'Click & type to preview'}
                        </span>
                        {activeFont.stack && (
                            <span
                                dir="ltr"
                                className="truncate font-mono text-[10px] text-zinc-500"
                            >
                                {activeFont.stack}
                            </span>
                        )}
                    </div>

                    <textarea
                        rows={2}
                        value={previewText}
                        onChange={(e) => setPreviewText(e.target.value)}
                        aria-label={isRtl ? 'نص تجربة الخط' : 'Type preview text'}
                        style={{
                            fontFamily: activeFont.stack || activeFont.name,
                            fontSize: `${fontSize}px`,
                            lineHeight,
                            letterSpacing: `${letterSpacing}em`,
                            fontWeight: activeFont.defaultWeight || 700,
                        }}
                        className="w-full resize-none rounded-2xl border border-white/10 bg-[#0a0c0a]/80 p-5 text-white placeholder-zinc-600 outline-none transition-colors focus:border-[#b6f04a]/50"
                    />
                </div>

                {/* Weight Scale Waterfall */}
                {showWeightScale && (
                    <div className="border-t border-white/10 bg-[#0d100d]/70">
                        {weights.map((weight) => (
                            <div
                                key={weight}
                                className="flex flex-col gap-2 border-b border-white/5 px-5 py-4 last:border-b-0 sm:flex-row sm:items-baseline sm:gap-6 sm:px-8"
                            >
                                <div className="flex w-36 shrink-0 items-center gap-2 font-mono text-[11px] text-zinc-500">
                                    <span className="rounded bg-white/[0.06] px-2 py-0.5 font-bold text-[#b6f04a] tabular-nums">
                                        {weight}
                                    </span>
                                    <span>{WEIGHT_LABELS[weight] || weight}</span>
                                </div>

                                <p
                                    style={{
                                        fontFamily: activeFont.stack || activeFont.name,
                                        fontWeight: weight,
                                    }}
                                    className="min-w-0 flex-1 truncate text-xl text-zinc-100 sm:text-2xl"
                                >
                                    {previewText || fallbackText}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default TypographyBlock;
