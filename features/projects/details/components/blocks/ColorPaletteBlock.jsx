'use client';

import { useState } from 'react';
import { Check, Copy, Palette } from 'lucide-react';

function hexToRgb(hex = '#000000') {
    const clean = hex.replace('#', '').trim();
    const full =
        clean.length === 3
            ? clean
                .split('')
                .map((c) => c + c)
                .join('')
            : clean;

    if (!/^[0-9a-fA-F]{6}$/.test(full)) {
        return { r: 0, g: 0, b: 0 };
    }

    return {
        r: parseInt(full.slice(0, 2), 16),
        g: parseInt(full.slice(2, 4), 16),
        b: parseInt(full.slice(4, 6), 16),
    };
}

function getLuminance({ r, g, b }) {
    const toLinear = (v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastRatio(hexA, hexB) {
    const l1 = getLuminance(hexToRgb(hexA));
    const l2 = getLuminance(hexToRgb(hexB));
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
}

function getWcagBadge(ratio) {
    if (ratio >= 7) return { label: 'AAA', tone: 'bg-[#b6f04a]/15 text-[#b6f04a] border-[#b6f04a]/40' };
    if (ratio >= 4.5) return { label: 'AA', tone: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35' };
    if (ratio >= 3) return { label: 'AA Large', tone: 'bg-amber-500/15 text-amber-300 border-amber-400/35' };
    return { label: 'Low', tone: 'bg-red-500/15 text-red-300 border-red-400/35' };
}

export function ColorPaletteBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        columns = 4,              // 2 | 3 | 4
        showRgb = true,
        showContrast = true,
        contrastBase = '#0a0c0a', // surface color to test contrast against
    } = ui;

    const { eyebrow, heading, description, colors = [] } = content;
    const [copiedKey, setCopiedKey] = useState(null);

    if (!Array.isArray(colors) || colors.length === 0) return null;

    const colsClass =
        columns === 2
            ? 'sm:grid-cols-2'
            : columns === 3
                ? 'sm:grid-cols-2 lg:grid-cols-3'
                : 'sm:grid-cols-2 lg:grid-cols-4';

    const copyValue = async (value, key) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedKey(key);
            setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1600);
        } catch {
            // Silently ignore clipboard failures in restricted contexts
        }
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

                    {showContrast && (
                        <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-[#101410] px-3.5 py-1.5 font-mono text-[11px] text-zinc-400 rtl:font-sans">
                            <Palette className="h-3.5 w-3.5 text-[#b6f04a]" />
                            <span>
                                {isRtl ? 'نسبة التباين مقابل' : 'Contrast vs.'}{' '}
                                <span dir="ltr" className="text-zinc-200">
                                    {contrastBase.toUpperCase()}
                                </span>
                            </span>
                        </div>
                    )}
                </div>
            )}

            {/* Swatch Grid */}
            <div className={`grid grid-cols-1 gap-4 ${colsClass}`}>
                {colors.map((item, idx) => {
                    const hex = (item.hex || '#000000').toUpperCase();
                    const rgb = hexToRgb(hex);
                    const rgbString = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
                    const compareTarget = item.compareAgainst || contrastBase;
                    const ratio = getContrastRatio(hex, compareTarget);
                    const badge = getWcagBadge(ratio);

                    // Pick readable text overlay for the swatch preview box
                    const ratioVsWhite = getContrastRatio(hex, '#FFFFFF');
                    const ratioVsDark = getContrastRatio(hex, '#0A0C0A');
                    const previewTextClass =
                        ratioVsWhite >= ratioVsDark ? 'text-white' : 'text-[#0a0c0a]';

                    const hexKey = `${idx}-hex`;
                    const rgbKey = `${idx}-rgb`;

                    return (
                        <article
                            key={`${hex}-${idx}`}
                            className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101410]/90 transition-colors hover:border-[#b6f04a]/40"
                        >
                            {/* Live Swatch Preview (click to copy HEX) */}
                            <button
                                type="button"
                                onClick={() => copyValue(hex, hexKey)}
                                style={{ backgroundColor: hex }}
                                aria-label={isRtl ? `نسخ ${hex}` : `Copy ${hex}`}
                                className={`relative flex h-32 w-full cursor-pointer flex-col justify-between p-4 text-start transition-transform active:scale-[0.99] ${previewTextClass}`}
                            >
                                <div className="flex w-full items-center justify-between">
                                    <span className="font-mono text-xs font-bold opacity-80">
                                        {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold backdrop-blur-sm">
                                        {copiedKey === hexKey ? (
                                            <>
                                                <Check className="h-3 w-3" />
                                                <span>{isRtl ? 'تم النسخ' : 'Copied'}</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-3 w-3" />
                                                <span>{isRtl ? 'نسخ' : 'Copy'}</span>
                                            </>
                                        )}
                                    </span>
                                </div>

                                <span dir="ltr" className="font-mono text-lg font-black tracking-tight">
                                    {hex}
                                </span>
                            </button>

                            {/* Metadata & Copy Controls */}
                            <div className="space-y-3 p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <h3 className="truncate text-sm font-bold text-white">
                                            {item.name}
                                        </h3>
                                        {item.role && (
                                            <p className="mt-0.5 text-xs text-zinc-400">
                                                {item.role}
                                            </p>
                                        )}
                                    </div>

                                    {showContrast && (
                                        <span
                                            dir="ltr"
                                            className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${badge.tone}`}
                                        >
                                            {badge.label} · {ratio.toFixed(1)}:1
                                        </span>
                                    )}
                                </div>

                                {/* Click-to-copy HEX & RGB rows */}
                                <div className="space-y-1.5 border-t border-white/10 pt-3">
                                    <button
                                        type="button"
                                        dir="ltr"
                                        onClick={() => copyValue(hex, hexKey)}
                                        className="flex w-full cursor-pointer items-center justify-between rounded-lg bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white"
                                    >
                                        <span className="text-zinc-500">HEX</span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <span>{hex}</span>
                                            {copiedKey === hexKey ? (
                                                <Check className="h-3 w-3 text-[#b6f04a]" />
                                            ) : (
                                                <Copy className="h-3 w-3 opacity-50" />
                                            )}
                                        </span>
                                    </button>

                                    {showRgb && (
                                        <button
                                            type="button"
                                            dir="ltr"
                                            onClick={() => copyValue(rgbString, rgbKey)}
                                            className="flex w-full cursor-pointer items-center justify-between rounded-lg bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white"
                                        >
                                            <span className="text-zinc-500">RGB</span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <span>{rgbString}</span>
                                                {copiedKey === rgbKey ? (
                                                    <Check className="h-3 w-3 text-[#b6f04a]" />
                                                ) : (
                                                    <Copy className="h-3 w-3 opacity-50" />
                                                )}
                                            </span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}

export default ColorPaletteBlock;
