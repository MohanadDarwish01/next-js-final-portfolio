'use client';

import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Mail } from 'lucide-react';

export function CtaBannerBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        align = 'center',   // 'center' | 'left' | 'split'
        showGrid = true,
        showGlow = true,
    } = ui;

    const {
        eyebrow,
        badge,
        heading,
        description,
        primaryLabel,
        primaryHref = '/contact',
        secondaryLabel,
        secondaryHref,
        highlights = [],
    } = content;

    if (!heading) return null;

    const isCentered = align === 'center';
    const isSplit = align === 'split';
    const isExternal = (href = '') => /^https?:\/\//i.test(href) || href.startsWith('mailto:');

    const renderActionLink = (href, label, variant = 'primary') => {
        const external = isExternal(href);
        const className =
            variant === 'primary'
                ? 'inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#A8FF35] px-6 text-xs font-bold text-[#080A08] shadow-[0_0_24px_-6px_rgba(168,255,53,0.65)] transition-all hover:scale-[1.02] hover:bg-[#b8ff57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A8FF35] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101410]'
                : 'inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 text-xs font-semibold text-zinc-100 transition-colors hover:border-[#A8FF35]/50 hover:text-[#A8FF35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A8FF35]';

        const inner = (
            <>
                {variant === 'secondary' && href?.startsWith('mailto:') && (
                    <Mail className="h-3.5 w-3.5" />
                )}
                <span>{label}</span>
                {variant === 'primary' && (
                    <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                )}
            </>
        );

        if (external) {
            return (
                <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noreferrer' : undefined}
                    className={className}
                >
                    {inner}
                </a>
            );
        }

        return (
            <Link href={href} className={className}>
                {inner}
            </Link>
        );
    };

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-[#A8FF35]/25 bg-[#101410] p-8 sm:p-12 lg:p-14">
                {/* Ambient radial glow */}
                {showGlow && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(168,255,53,0.16),transparent_65%)]"
                    />
                )}

                {/* Subtle grid texture */}
                {showGrid && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-20"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                            backgroundSize: '36px 36px',
                            maskImage:
                                'radial-gradient(ellipse at center, black 40%, transparent 85%)',
                        }}
                    />
                )}

                {/* Content Wrapper */}
                <div
                    className={`relative z-10 ${isSplit
                        ? 'flex flex-col justify-between gap-8 lg:flex-row lg:items-center'
                        : isCentered
                            ? 'flex flex-col items-center text-center'
                            : 'flex flex-col items-start text-start'
                        }`}
                >
                    <div className={isSplit ? 'max-w-2xl' : 'flex flex-col items-inherit'}>
                        {/* Eyebrow / Live Status Badge */}
                        <div
                            className={`flex flex-wrap items-center gap-3 ${isCentered ? 'justify-center' : ''
                                }`}
                        >
                            {eyebrow && (
                                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#A8FF35] uppercase rtl:font-sans rtl:tracking-normal">
                                    {eyebrow}
                                </p>
                            )}
                            {badge && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A8FF35]/30 bg-[#A8FF35]/10 px-3 py-1 font-mono text-[10px] font-semibold text-[#A8FF35] rtl:font-sans">
                                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A8FF35]" />
                                    {badge}
                                </span>
                            )}
                        </div>

                        <h2 className="mt-3 max-w-2xl text-2xl font-black tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
                            {heading}
                        </h2>

                        {description && (
                            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                                {description}
                            </p>
                        )}
                    </div>

                    {/* Actions */}
                    <div
                        className={`flex flex-wrap items-center gap-3 ${isSplit ? 'shrink-0' : 'mt-7'
                            } ${isCentered ? 'justify-center' : ''}`}
                    >
                        {renderActionLink(
                            primaryHref,
                            primaryLabel || (isRtl ? 'ابدأ مشروعك الآن' : 'Start a Project'),
                            'primary'
                        )}

                        {secondaryLabel && secondaryHref &&
                            renderActionLink(secondaryHref, secondaryLabel, 'secondary')}
                    </div>
                </div>

                {/* Optional Highlights Strip */}
                {Array.isArray(highlights) && highlights.length > 0 && (
                    <div
                        className={`relative z-10 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-xs text-zinc-400 ${isCentered ? 'justify-center' : ''
                            }`}
                    >
                        {highlights.map((item, idx) => (
                            <span key={`${item}-${idx}`} className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#A8FF35]" />
                                <span>{item}</span>
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default CtaBannerBlock;
