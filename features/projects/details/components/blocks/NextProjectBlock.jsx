'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export function NextProjectBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        showPreviewImage = true,
        showBackLink = true,
        align = 'left', // 'left' | 'center'
    } = ui;

    const {
        eyebrow,
        nextTitle,
        nextSummary,
        nextSlug,
        nextImage,
        nextCategory,
        backLabel,
        backHref = '/projects',
    } = content;

    if (!nextSlug && !nextTitle) return null;

    const isCentered = align === 'center';
    const nextHref = `/projects/${encodeURIComponent(nextSlug)}`;

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <Link
                href={nextHref}
                className="group relative block overflow-hidden rounded-3xl border border-white/10 bg-[#101410]/90 transition-all duration-300 hover:border-[#b6f04a]/50 hover:shadow-[0_24px_60px_-24px_rgba(182,240,74,0.28)]"
            >
                <div
                    className={`grid grid-cols-1 items-center gap-8 p-6 sm:p-10 ${showPreviewImage && nextImage && !isCentered
                        ? 'lg:grid-cols-12'
                        : ''
                        }`}
                >
                    <div
                        className={`${showPreviewImage && nextImage && !isCentered
                            ? 'lg:col-span-7'
                            : 'mx-auto max-w-2xl'
                            } ${isCentered ? 'flex flex-col items-center text-center' : ''}`}
                    >
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                                {eyebrow || (isRtl ? 'المشروع التالي' : 'Next Project')}
                            </span>
                            {nextCategory && (
                                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-zinc-400">
                                    {nextCategory}
                                </span>
                            )}
                        </div>

                        <h2 className="mt-3 text-2xl font-black tracking-tight text-white transition-colors group-hover:text-[#b6f04a] sm:text-4xl">
                            {nextTitle}
                        </h2>

                        {nextSummary && (
                            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                                {nextSummary}
                            </p>
                        )}

                        <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-[#b6f04a]">
                            <span>{isRtl ? 'عرض دراسة الحالة' : 'View Case Study'}</span>
                            <ArrowRight className={`h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 ${isRtl ? '-scale-x-100 group-hover:-translate-x-1' : ''}`} />
                        </span>
                    </div>

                    {showPreviewImage && nextImage && !isCentered && (
                        <div className="lg:col-span-5">
                            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0a0c0a]">
                                <Image
                                    src={nextImage}
                                    alt={nextTitle || 'Next project preview'}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </Link>

            {showBackLink && (
                <div className="mt-6 flex justify-center">
                    <Link
                        href={backHref}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#b6f04a]/40 hover:text-[#b6f04a]"
                    >
                        <ArrowLeft className="h-3.5 w-3.5 rtl:-scale-x-100" />
                        <span>{backLabel || (isRtl ? 'كل المشاريع' : 'Back to All Projects')}</span>
                    </Link>
                </div>
            )}
        </section>
    );
}

export default NextProjectBlock;
