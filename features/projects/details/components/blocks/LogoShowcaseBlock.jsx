'use client';

import { useState } from 'react';
import {
    Check,
    Copy,
    Download,
    Grid3x3,
    ImagePlus,
} from 'lucide-react';

const CHECKERBOARD_STYLE = {
    backgroundImage:
        'linear-gradient(45deg, rgba(255,255,255,0.08) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.08) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.08) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.08) 75%)',
    backgroundSize: '16px 16px',
    backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
};

// Detects whether a hex background is light (so guides stay readable on white or lime tiles)
function isLightColor(hex = '#101410') {
    const clean = String(hex).replace('#', '').trim();
    const full =
        clean.length === 3
            ? clean
                .split('')
                .map((c) => c + c)
                .join('')
            : clean.slice(0, 6);
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return false;

    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.58;
}

function ClearspaceOverlay({ config, globalEnabled, bgColor }) {
    if (!globalEnabled || !config?.enabled) return null;

    const light = isLightColor(bgColor);
    const unit = config.unit || 'percent';
    const rawValue = Number.isFinite(config.value) ? config.value : 20;
    const insetPct =
        unit === 'percent'
            ? Math.min(34, Math.max(10, rawValue))
            : Math.min(30, Math.max(12, rawValue * 12));
    const badge = unit === 'percent' ? `${rawValue}%` : `${rawValue}x`;

    const strokeColor = light ? 'rgba(8,10,8,0.55)' : 'rgba(168,255,53,0.85)';
    const gridLineColor = light ? 'rgba(8,10,8,0.08)' : 'rgba(168,255,53,0.14)';
    const marginTint = light ? 'rgba(8,10,8,0.05)' : 'rgba(168,255,53,0.05)';
    const badgeClass = light
        ? 'bg-[#080A08]/90 text-[#A8FF35] border-black/10'
        : 'bg-[#080A08]/85 text-[#A8FF35] border-[#A8FF35]/35';

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
        >
            {/* Optional fine construction grid */}
            {config.style === 'guides' && (
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `linear-gradient(to right, ${gridLineColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridLineColor} 1px, transparent 1px)`,
                        backgroundSize: '20px 20px',
                    }}
                />
            )}

            {/* Outer safe-margin shaded frame */}
            <div
                className="absolute inset-0"
                style={{
                    boxShadow: `inset 0 0 0 9999px ${marginTint}`,
                    clipPath: `polygon(0% 0%, 0% 100%, ${insetPct}% 100%, ${insetPct}% ${insetPct}%, ${100 - insetPct}% ${insetPct}%, ${100 - insetPct}% ${100 - insetPct}%, ${insetPct}% ${100 - insetPct}%, ${insetPct}% 100%, 100% 100%, 100% 0%)`,
                }}
            />

            {/* Axis center ticks */}
            <span
                className="absolute top-0 start-1/2 h-2 w-px -translate-x-1/2 rtl:translate-x-1/2"
                style={{ backgroundColor: strokeColor }}
            />
            <span
                className="absolute bottom-0 start-1/2 h-2 w-px -translate-x-1/2 rtl:translate-x-1/2"
                style={{ backgroundColor: strokeColor }}
            />
            <span
                className="absolute start-0 top-1/2 h-px w-2 -translate-y-1/2"
                style={{ backgroundColor: strokeColor }}
            />
            <span
                className="absolute end-0 top-1/2 h-px w-2 -translate-y-1/2"
                style={{ backgroundColor: strokeColor }}
            />

            {/* Safe-zone box */}
            {config.style === 'brackets' ? (
                <div className="absolute" style={{ inset: `${insetPct}%` }}>
                    <span
                        className="absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2"
                        style={{ borderColor: strokeColor }}
                    />
                    <span
                        className="absolute -top-px -right-px h-4 w-4 border-t-2 border-r-2"
                        style={{ borderColor: strokeColor }}
                    />
                    <span
                        className="absolute -bottom-px -left-px h-4 w-4 border-b-2 border-l-2"
                        style={{ borderColor: strokeColor }}
                    />
                    <span
                        className="absolute -bottom-px -right-px h-4 w-4 border-b-2 border-r-2"
                        style={{ borderColor: strokeColor }}
                    />
                </div>
            ) : (
                <div
                    className={`absolute rounded-lg border ${config.style === 'dashed' ? 'border-dashed' : 'border-solid'
                        }`}
                    style={{ inset: `${insetPct}%`, borderColor: strokeColor }}
                />
            )}

            {/* Clearspace badge */}
            <span
                dir="ltr"
                className={`absolute top-2.5 start-1/2 -translate-x-1/2 rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold tracking-wide shadow-sm backdrop-blur-sm rtl:translate-x-1/2 ${badgeClass}`}
            >
                {badge}
            </span>
        </div>
    );
}

export function LogoShowcaseBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        globalGridEnabled: initialGrid = true,
        allowDownloads = true,
    } = ui;

    const {
        eyebrow,
        heading,
        description,
        brandName = 'Brand',
        slots = [],
    } = content;

    const [globalGridEnabled, setGlobalGridEnabled] = useState(Boolean(initialGrid));
    const [copiedId, setCopiedId] = useState(null);

    if (!Array.isArray(slots) || slots.length === 0) return null;

    const hasAnyAsset = slots.some((s) => Boolean(s.assetUrl));

    const handleCopySvg = async (slot) => {
        if (!slot.assetUrl || slot.fileType !== 'svg') return;
        try {
            const res = await fetch(slot.assetUrl);
            const text = await res.text();
            await navigator.clipboard.writeText(text);
            setCopiedId(slot.id);
            setTimeout(() => setCopiedId((id) => (id === slot.id ? null : id)), 1600);
        } catch {
            // Silently ignore clipboard restrictions
        }
    };

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header + Global Grid Toggle */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                    {eyebrow && (
                        <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#A8FF35] uppercase rtl:font-sans rtl:tracking-normal">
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
                    onClick={() => setGlobalGridEnabled((v) => !v)}
                    className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-all ${globalGridEnabled
                            ? 'border-[#A8FF35]/50 bg-[#A8FF35]/15 text-[#A8FF35] shadow-[0_0_20px_-8px_rgba(168,255,53,0.6)]'
                            : 'border-white/10 bg-[#101410] text-zinc-300 hover:border-white/25'
                        }`}
                >
                    <Grid3x3 className="h-3.5 w-3.5" />
                    <span>{isRtl ? 'شبكة الأمان' : 'Clearspace Grid'}</span>
                </button>
            </div>

            {/* Empty State */}
            {!hasAnyAsset ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#101410]/70 px-6 py-16 text-center">
                    <ImagePlus className="mb-3 h-7 w-7 text-zinc-500" />
                    <p className="text-sm font-semibold text-zinc-200">
                        {isRtl ? 'لا توجد شعارات مضافة بعد' : 'No logo assets added yet'}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {slots.map((slot) => {
                        const padPct =
                            globalGridEnabled && slot.clearspace?.enabled
                                ? Math.min(
                                    30,
                                    Math.max(
                                        12,
                                        slot.clearspace.unit === 'percent'
                                            ? slot.clearspace.value
                                            : slot.clearspace.value * 14
                                    )
                                )
                                : 14;

                        return (
                            <article
                                key={slot.id}
                                className={`group flex h-full flex-col overflow-hidden rounded-2xl bg-[#101410] transition-all duration-200 ${slot.showBorder
                                        ? 'border border-white/10 hover:border-[#A8FF35]/40'
                                        : 'border border-transparent'
                                    }`}
                            >
                                {/* Uniform Height Stage */}
                                <div
                                    style={{
                                        backgroundColor: slot.bgColor || '#101410',
                                        ...(slot.showCheckerboard ? CHECKERBOARD_STYLE : {}),
                                    }}
                                    className="relative flex h-64 w-full items-center justify-center overflow-hidden sm:h-72"
                                >
                                    <ClearspaceOverlay
                                        config={slot.clearspace}
                                        globalEnabled={globalGridEnabled}
                                        bgColor={slot.bgColor}
                                    />

                                    {slot.assetUrl ? (
                                        <div
                                            className="relative z-0 flex h-full w-full items-center justify-center transition-all duration-200"
                                            style={{ padding: `${padPct}%` }}
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={slot.assetUrl}
                                                alt={`${brandName} — ${slot.label}`}
                                                className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                                            />
                                        </div>
                                    ) : (
                                        <span className="text-xl font-black tracking-tight text-zinc-500">
                                            {brandName}
                                        </span>
                                    )}
                                </div>

                                {/* Aligned Footer */}
                                <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 bg-[#0d100d] px-4 py-3.5">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-white">
                                            {slot.label}
                                        </p>
                                        <div
                                            dir="ltr"
                                            className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-zinc-400 uppercase"
                                        >
                                            <span
                                                className="h-2 w-2 shrink-0 rounded-full border border-white/25"
                                                style={{ backgroundColor: slot.bgColor || '#101410' }}
                                            />
                                            <span className="truncate">
                                                {slot.kind} · {slot.fileType} · {slot.bgColor}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                        {slot.assetUrl && slot.fileType === 'svg' && (
                                            <button
                                                type="button"
                                                onClick={() => handleCopySvg(slot)}
                                                aria-label={isRtl ? 'نسخ SVG' : 'Copy SVG'}
                                                title={isRtl ? 'نسخ SVG' : 'Copy SVG'}
                                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:border-[#A8FF35]/50 hover:text-[#A8FF35]"
                                            >
                                                {copiedId === slot.id ? (
                                                    <Check className="h-3.5 w-3.5 text-[#A8FF35]" />
                                                ) : (
                                                    <Copy className="h-3.5 w-3.5" />
                                                )}
                                            </button>
                                        )}

                                        {allowDownloads && slot.assetUrl && (
                                            <a
                                                href={slot.assetUrl}
                                                download={`${brandName}-${slot.kind}.${slot.fileType === 'other' ? 'png' : slot.fileType
                                                    }`}
                                                aria-label={isRtl ? 'تحميل' : 'Download'}
                                                title={isRtl ? 'تحميل' : 'Download'}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:border-[#A8FF35]/50 hover:text-[#A8FF35]"
                                            >
                                                <Download className="h-3.5 w-3.5" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default LogoShowcaseBlock;
