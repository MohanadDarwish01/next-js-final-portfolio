'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Sparkles } from 'lucide-react';

const ASPECT_MAP = {
    '16/9': 'aspect-video',
    '21/9': 'aspect-[21/9]',
    '4/3': 'aspect-[4/3]',
    square: 'aspect-square',
};

export function HeroBlock({ ui = {}, content = {}, isRtl = false }) {

    const {
        layout = 'split', // 'centered' | 'split' | 'full-bleed'
        theme = 'dark',   // 'dark' | 'lime-accent'
        showBadges = true,
        showBackLink = true,
        showCta = true,
        aspectRatio = '16/9',
    } = ui;

    const {
        eyebrow,
        title,
        summary,
        coverImage,
        year,
        categoryLabel,
        tags = [],
        ctaLabel,
        ctaUrl,
        repoLabel,
        repoUrl,
        backLabel,
        backHref = '/projects',
    } = content;

    const aspectClass = ASPECT_MAP[aspectRatio] || ASPECT_MAP['16/9'];
    const isAccent = theme === 'lime-accent';

    const BadgesRow = showBadges && (categoryLabel || year || tags.length > 0) && (
        <div
            className={`flex flex-wrap items-center gap-2 ${layout === 'centered' ? 'justify-center' : 'justify-start'
                }`}
        >
            {categoryLabel && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#b6f04a]">
                    <Sparkles className="h-3 w-3" />
                    {categoryLabel}
                </span>
            )}
            {year && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-300 tabular-nums">
                    {year}
                </span>
            )}
            {tags.slice(0, 3).map((tag) => (
                <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-400"
                >
                    {tag}
                </span>
            ))}
        </div>
    );

    const ActionsRow = showCta && (ctaUrl || repoUrl) && (
        <div
            className={`mt-6 flex flex-wrap items-center gap-3 ${layout === 'centered' ? 'justify-center' : 'justify-start'
                }`}
        >
            {ctaUrl && (
                <a
                    href={ctaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#b6f04a] px-5 text-xs font-bold text-[#0a0c0a] shadow-[0_0_24px_-8px_rgba(182,240,74,0.65)] transition-transform hover:scale-[1.02]"
                >
                    <span>{ctaLabel || (isRtl ? 'عرض مباشر' : 'Live Demo')}</span>
                    <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                </a>
            )}
            {repoUrl && (
                <a
                    href={repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                >
                    <svg
                        className="h-4 w-4 fill-current"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                    </svg>

                    <span>{repoLabel || (isRtl ? 'الكود المصدري' : 'Source Code')}</span>
                </a>
            )}
        </div>
    );

    return (
        <header
            className={`relative isolate mx-auto w-full max-w-7xl overflow-hidden px-4 pt-28 sm:px-6 sm:pt-32 lg:px-8 ${isAccent
                ? 'before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-[420px] before:bg-[radial-gradient(ellipse_at_top,rgba(182,240,74,0.22),transparent_70%)]'
                : ''
                }`}
        >
            {showBackLink && (
                <Link
                    href={backHref}
                    className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-[#b6f04a]"
                >
                    <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />
                    <span>{backLabel || (isRtl ? 'العودة للمشاريع' : 'Back to Projects')}</span>
                </Link>
            )}

            {layout === 'full-bleed' ? (
                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101410]">
                    <div className={`relative w-full ${aspectClass} min-h-[360px]`}>
                        {coverImage && (
                            <Image
                                src={coverImage}
                                alt={title || 'Project cover'}
                                fill
                                priority
                                className="object-cover"
                            />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c0a] via-[#0a0c0a]/65 to-transparent" />
                        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
                            {BadgesRow}
                            {eyebrow && (
                                <p className="mt-4 font-mono text-xs font-semibold tracking-[0.18em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                                    {eyebrow}
                                </p>
                            )}
                            <h1 className="mt-2 max-w-3xl text-3xl font-black tracking-tight text-white sm:text-5xl">
                                {title}
                            </h1>
                            {summary && (
                                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300">
                                    {summary}
                                </p>
                            )}
                            {ActionsRow}
                        </div>
                    </div>
                </div>
            ) : layout === 'centered' ? (
                <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
                    {BadgesRow}
                    {eyebrow && (
                        <p className="mt-5 font-mono text-xs font-semibold tracking-[0.18em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                            {eyebrow}
                        </p>
                    )}
                    <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                        {title}
                    </h1>
                    {summary && (
                        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                            {summary}
                        </p>
                    )}
                    {ActionsRow}
                    {coverImage && (
                        <div
                            className={`relative mt-10 w-full overflow-hidden rounded-3xl border border-white/10 bg-[#101410] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] ${aspectClass}`}
                        >
                            <Image
                                src={coverImage}
                                alt={title || 'Project cover'}
                                fill
                                priority
                                className="object-cover"
                            />
                        </div>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                        {BadgesRow}
                        {eyebrow && (
                            <p className="mt-5 font-mono text-xs font-semibold tracking-[0.18em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                                {eyebrow}
                            </p>
                        )}
                        <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
                            {title}
                        </h1>
                        {summary && (
                            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
                                {summary}
                            </p>
                        )}
                        {ActionsRow}
                    </div>

                    {coverImage && (
                        <div className="lg:col-span-6">
                            <div
                                className={`relative w-full overflow-hidden rounded-3xl border border-white/10 bg-[#101410] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] ${aspectClass}`}
                            >
                                <Image
                                    src={coverImage}
                                    alt={title || 'Project cover'}
                                    fill
                                    priority
                                    className="object-cover"
                                />
                            </div>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
}

export default HeroBlock;
