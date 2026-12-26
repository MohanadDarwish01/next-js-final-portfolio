'use client';

import { useState } from 'react';
import {
    BadgeCheck,
    Bookmark,
    ChevronLeft,
    ChevronRight,
    Columns3,
    Heart,
    ImagePlus,
    LayoutList,
    MessageCircle,
    MoreHorizontal,
    Repeat2,
    Send,
    Share2,
    ThumbsUp,
    TrendingUp,
} from 'lucide-react';

const PLATFORMS = [
    { id: 'instagram', label: 'Instagram' },
    { id: 'linkedin', label: 'LinkedIn' },
    { id: 'x', label: 'X' },
];

function AvatarBadge({ account, isLight }) {
    if (account?.avatarUrl) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={account.avatarUrl}
                alt={account.name || account.handle || 'Avatar'}
                className="h-9 w-9 shrink-0 rounded-full border border-white/15 object-cover"
            />
        );
    }

    const initial = String(account?.name || account?.handle || 'P')
        .replace('@', '')
        .trim()
        .slice(0, 1)
        .toUpperCase();

    return (
        <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-black ${isLight
                    ? 'border-black/15 bg-[#080A08] text-[#A8FF35]'
                    : 'border-[#A8FF35]/50 bg-[#0d140a] text-[#A8FF35]'
                }`}
        >
            {initial}
        </span>
    );
}

function MediaCarousel({ media = [], aspectClass, isRtl, isLight }) {
    const [index, setIndex] = useState(0);

    if (!media.length) {
        return (
            <div
                className={`flex ${aspectClass} w-full flex-col items-center justify-center gap-2 border-y ${isLight
                        ? 'border-black/10 bg-zinc-100 text-zinc-500'
                        : 'border-white/10 bg-[#080A08] text-zinc-500'
                    }`}
            >
                <ImagePlus className="h-6 w-6 opacity-60" />
                <span className="font-mono text-[11px]">
                    {isRtl ? 'لا توجد صور مضافة' : 'No media added'}
                </span>
            </div>
        );
    }

    const current = media[index] || media[0];
    const hasMultiple = media.length > 1;

    return (
        <div
            className={`relative ${aspectClass} w-full overflow-hidden ${isLight ? 'bg-zinc-100' : 'bg-[#080A08]'
                }`}
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={current.url}
                alt={current.alt || `Slide ${index + 1}`}
                className="h-full w-full object-cover"
            />

            {hasMultiple && (
                <>
                    <span
                        dir="ltr"
                        className="absolute top-3 end-3 rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-sm"
                    >
                        {index + 1} / {media.length}
                    </span>

                    <button
                        type="button"
                        onClick={() => setIndex((i) => (i - 1 + media.length) % media.length)}
                        aria-label={isRtl ? 'السابق' : 'Previous'}
                        className="absolute start-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/65 text-white backdrop-blur-sm transition-colors hover:bg-black/90"
                    >
                        <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" />
                    </button>

                    <button
                        type="button"
                        onClick={() => setIndex((i) => (i + 1) % media.length)}
                        aria-label={isRtl ? 'التالي' : 'Next'}
                        className="absolute end-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/65 text-white backdrop-blur-sm transition-colors hover:bg-black/90"
                    >
                        <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
                    </button>
                </>
            )}
        </div>
    );
}

function InstagramFrame({ account, media, caption, hashtags, metaLine, metrics, isLight, isRtl }) {
    const surface = isLight
        ? 'border-black/10 bg-white text-zinc-900'
        : 'border-white/10 bg-[#0b0e0b] text-zinc-100';
    const muted = isLight ? 'text-zinc-500' : 'text-zinc-400';

    return (
        <article className={`mx-auto w-full max-w-[400px] overflow-hidden rounded-2xl border shadow-2xl ${surface}`}>
            {/* Header */}
            <div className="flex items-center justify-between px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                    <AvatarBadge account={account} isLight={isLight} />
                    <div className="min-w-0 leading-tight">
                        <div className="flex items-center gap-1">
                            <span dir="ltr" className="truncate text-xs font-bold">
                                {account.handle || '@brand'}
                            </span>
                            {account.verified && (
                                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#A8FF35]" />
                            )}
                        </div>
                        {account.name && (
                            <p className={`truncate text-[10px] ${muted}`}>{account.name}</p>
                        )}
                    </div>
                </div>
                <MoreHorizontal className={`h-4 w-4 shrink-0 ${muted}`} />
            </div>

            {/* Carousel Media */}
            <MediaCarousel media={media} aspectClass="aspect-square" isRtl={isRtl} isLight={isLight} />

            {/* Actions */}
            <div className="flex items-center justify-between px-3.5 py-3">
                <div className="flex items-center gap-3.5">
                    <Heart className="h-5 w-5" />
                    <MessageCircle className="h-5 w-5" />
                    <Send className="h-5 w-5" />
                </div>
                <Bookmark className="h-5 w-5" />
            </div>

            {/* Caption & Hashtags */}
            <div className="space-y-1.5 px-3.5 pb-4 text-xs">
                {metrics?.enabled && metrics.likes && (
                    <p className="font-bold tabular-nums">
                        {metrics.likes} {isRtl ? 'إعجاب' : 'likes'}
                    </p>
                )}
                <p className={`leading-relaxed ${isLight ? 'text-zinc-700' : 'text-zinc-300'}`}>
                    <span dir="ltr" className="me-1.5 font-bold text-white">
                        {account.handle || '@brand'}
                    </span>
                    {caption}
                </p>
                {hashtags && (
                    <p dir="ltr" className="text-[11px] text-[#A8FF35]/85">
                        {hashtags}
                    </p>
                )}
                {metaLine && (
                    <p className={`pt-0.5 text-[10px] ${muted}`}>{metaLine}</p>
                )}
            </div>
        </article>
    );
}

function LinkedInFrame({ account, media, caption, metrics, isLight, isRtl }) {
    const surface = isLight
        ? 'border-black/10 bg-white text-zinc-900'
        : 'border-white/10 bg-[#0b0e0b] text-zinc-100';
    const muted = isLight ? 'text-zinc-500' : 'text-zinc-400';
    const divider = isLight ? 'border-black/10' : 'border-white/10';

    return (
        <article className={`mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border shadow-2xl ${surface}`}>
            <div className="flex items-center gap-3 p-4">
                <AvatarBadge account={account} isLight={isLight} />
                <div className="min-w-0 leading-tight">
                    <div className="flex items-center gap-1">
                        <span className="truncate text-sm font-bold">{account.name || 'Brand'}</span>
                        {account.verified && (
                            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#A8FF35]" />
                        )}
                    </div>
                    <p dir="ltr" className={`truncate text-[11px] ${muted}`}>
                        {account.handle || '@brand'}
                    </p>
                </div>
            </div>

            <p className={`px-4 pb-3 text-xs leading-relaxed sm:text-sm ${isLight ? 'text-zinc-800' : 'text-zinc-200'}`}>
                {caption}
            </p>

            <MediaCarousel media={media} aspectClass="aspect-[1.91/1]" isRtl={isRtl} isLight={isLight} />

            {metrics?.enabled && (metrics.likes || metrics.comments) && (
                <div className={`flex items-center justify-between border-b px-4 py-2 text-[11px] ${divider} ${muted}`}>
                    <span className="tabular-nums">
                        {metrics.likes ? `${metrics.likes} ${isRtl ? 'تفاعل' : 'reactions'}` : ''}
                    </span>
                    <span className="tabular-nums">
                        {metrics.comments ? `${metrics.comments} ${isRtl ? 'تعليق' : 'comments'}` : ''}
                    </span>
                </div>
            )}

            <div className={`grid grid-cols-4 px-2 py-2 text-center text-[11px] ${muted}`}>
                <span className="inline-flex items-center justify-center gap-1.5 py-1.5">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{isRtl ? 'إعجاب' : 'Like'}</span>
                </span>
                <span className="inline-flex items-center justify-center gap-1.5 py-1.5">
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{isRtl ? 'تعليق' : 'Comment'}</span>
                </span>
                <span className="inline-flex items-center justify-center gap-1.5 py-1.5">
                    <Repeat2 className="h-3.5 w-3.5" />
                    <span>{isRtl ? 'نشر' : 'Repost'}</span>
                </span>
                <span className="inline-flex items-center justify-center gap-1.5 py-1.5">
                    <Send className="h-3.5 w-3.5" />
                    <span>{isRtl ? 'إرسال' : 'Send'}</span>
                </span>
            </div>
        </article>
    );
}

function XFrame({ account, media, caption, metrics, isLight, isRtl }) {
    const surface = isLight
        ? 'border-black/10 bg-white text-zinc-900'
        : 'border-white/10 bg-[#0b0e0b] text-zinc-100';
    const muted = isLight ? 'text-zinc-500' : 'text-zinc-400';

    return (
        <article className={`mx-auto w-full max-w-[460px] rounded-2xl border p-4 shadow-2xl ${surface}`}>
            <div className="flex items-start gap-3">
                <AvatarBadge account={account} isLight={isLight} />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-bold">{account.name || 'Brand'}</span>
                        {account.verified && (
                            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#A8FF35]" />
                        )}
                        <span dir="ltr" className={muted}>
                            {account.handle || '@brand'}
                        </span>
                    </div>

                    <p className={`mt-1.5 text-sm leading-relaxed ${isLight ? 'text-zinc-800' : 'text-zinc-200'}`}>
                        {caption}
                    </p>

                    <div className="mt-3 overflow-hidden rounded-2xl border border-white/10">
                        <MediaCarousel media={media} aspectClass="aspect-[16/9]" isRtl={isRtl} isLight={isLight} />
                    </div>

                    <div className={`mt-3 flex items-center justify-between text-xs ${muted}`}>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>{metrics?.enabled ? metrics.comments || '' : ''}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Repeat2 className="h-3.5 w-3.5" />
                            <span>{metrics?.enabled ? metrics.shares || '' : ''}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Heart className="h-3.5 w-3.5" />
                            <span>{metrics?.enabled ? metrics.likes || '' : ''}</span>
                        </span>
                        <Share2 className="h-3.5 w-3.5" />
                    </div>
                </div>
            </div>
        </article>
    );
}

function SavesSparkline() {
    return (
        <svg
            viewBox="0 0 360 36"
            preserveAspectRatio="none"
            className="mt-3 h-8 w-full overflow-visible"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id="savesLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#A8FF35" stopOpacity="0.25" />
                    <stop offset="65%" stopColor="#A8FF35" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#A8FF35" stopOpacity="0.65" />
                </linearGradient>
                <linearGradient id="savesFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#A8FF35" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#A8FF35" stopOpacity="0" />
                </linearGradient>
            </defs>
            <path
                d="M0 30 C 60 28, 120 29, 175 24 C 220 20, 275 18, 360 12 L 360 36 L 0 36 Z"
                fill="url(#savesFillGrad)"
            />
            <path
                d="M0 30 C 60 28, 120 29, 175 24 C 220 20, 275 18, 360 12"
                fill="none"
                stroke="url(#savesLineGrad)"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function SocialCampaignBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        defaultPlatform = 'instagram',
        layoutMode = 'tabbed',
        frameTheme = 'dark',
    } = ui;

    const {
        eyebrow,
        heading,
        description,
        account = { name: 'Brand', handle: '@brand' },
        media = [],
        caption = '',
        hashtags = '',
        metaLine = '',
        metrics = { enabled: false },
        overrides = {},
    } = content;

    const [activePlatform, setActivePlatform] = useState(defaultPlatform);
    const [viewMode, setViewMode] = useState(layoutMode);

    const isLight = frameTheme === 'light';
    const getCaption = (platformId) => overrides?.[platformId]?.caption || caption;

    const renderFrame = (platformId) => {
        const props = {
            account,
            media,
            caption: getCaption(platformId),
            hashtags,
            metaLine,
            metrics,
            isLight,
            isRtl,
        };
        if (platformId === 'linkedin') return <LinkedInFrame {...props} />;
        if (platformId === 'x') return <XFrame {...props} />;
        return <InstagramFrame {...props} />;
    };

    const gridStats = [
        {
            label: isRtl ? 'الوصول' : 'Reach',
            value: metrics?.reach,
            delta: metrics?.reachDelta || (isRtl ? '+14.2%' : '+14.2%'),
            note: metrics?.reachNote || (isRtl ? 'مقارنة بالمنشور السابق' : 'vs last post'),
            hasPill: true,
        },
        {
            label: isRtl ? 'الإعجابات' : 'Likes',
            value: metrics?.likes,
            note: metrics?.likesNote || (isRtl ? 'الهدف 4.5K' : 'Target 4.5K'),
        },
        {
            label: isRtl ? 'التعليقات' : 'Comments',
            value: metrics?.comments,
            note: metrics?.commentsNote || (isRtl ? 'تفاعل مرتفع' : 'High interaction'),
        },
        {
            label: isRtl ? 'المشاركات' : 'Shares',
            value: metrics?.shares,
            note: metrics?.sharesNote || (isRtl ? 'أعلى 10% انتشاراً' : 'Top 10% viral'),
        },
    ].filter((s) => Boolean(s.value));

    return (
        <section className="relative mx-auto w-full max-w-7xl overflow-hidden px-4 sm:px-6 lg:px-8">
            {/* Subtle Header Grid Texture */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-25"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                    backgroundSize: '42px 42px',
                    maskImage: 'linear-gradient(to bottom, black 35%, transparent 100%)',
                }}
            />

            {/* Header + Controls */}
            <div className="relative z-10 mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                    {eyebrow && (
                        <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#A8FF35] uppercase rtl:font-sans rtl:tracking-normal">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#A8FF35]" />
                            <span>{eyebrow}</span>
                        </p>
                    )}
                    {heading && (
                        <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                            {heading}
                        </h2>
                    )}
                    {description && (
                        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                            {description}
                        </p>
                    )}
                </div>

                {/* Switcher Bar */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {viewMode === 'tabbed' && (
                        <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#101410] p-1">
                            {PLATFORMS.map((p) => {
                                const isActive = activePlatform === p.id;
                                return (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => setActivePlatform(p.id)}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${isActive
                                                ? 'bg-[#A8FF35] text-[#080A08] shadow-[0_0_20px_-6px_rgba(168,255,53,0.75)]'
                                                : 'text-zinc-300 hover:text-white'
                                            }`}
                                    >
                                        <span>{p.label}</span>
                                        {isActive && (
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#080A08]/60" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    <span className="hidden h-5 w-px bg-white/10 sm:inline-block" />

                    <button
                        type="button"
                        onClick={() => setViewMode((m) => (m === 'tabbed' ? 'grid' : 'tabbed'))}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-[#101410] px-3.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#A8FF35]/40 hover:text-[#A8FF35]"
                    >
                        {viewMode === 'tabbed' ? (
                            <>
                                <Columns3 className="h-3.5 w-3.5" />
                                <span>{isRtl ? 'عرض الكل' : 'All 3'}</span>
                            </>
                        ) : (
                            <>
                                <LayoutList className="h-3.5 w-3.5" />
                                <span>{isRtl ? 'تبويبات' : 'Tabbed'}</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Main Outer Container */}
            <div className="relative z-10 rounded-3xl border border-white/10 bg-[#0b0e0b] p-5 sm:p-8 lg:p-10">
                {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
                        {PLATFORMS.map((p) => (
                            <div key={p.id} className="space-y-3">
                                <span className="inline-block rounded-full border border-white/10 bg-[#101410] px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#A8FF35] uppercase">
                                    {p.label}
                                </span>
                                {renderFrame(p.id)}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
                        {/* Left: Post Mockup */}
                        <div
                            className={`flex items-center justify-center ${metrics?.enabled ? 'lg:col-span-5' : 'lg:col-span-12'
                                }`}
                        >
                            {renderFrame(activePlatform)}
                        </div>

                        {/* Right: Campaign Results Panel */}
                        {metrics?.enabled && (
                            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101410]/80 p-5 sm:p-6 lg:col-span-7">
                                <div>
                                    {/* Panel Heading */}
                                    <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.12em] text-white uppercase rtl:font-sans rtl:tracking-normal">
                                        <TrendingUp className="h-4 w-4 text-[#A8FF35]" />
                                        <span>
                                            {isRtl
                                                ? 'نتائج الحملة (تقديرية)'
                                                : 'Campaign Results (Est.)'}
                                        </span>
                                    </div>
                                    <div className="mt-2">
                                        <span className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
                                            {isRtl ? 'بيانات تقديرية مباشرة' : 'Live Estimated Data'}
                                        </span>
                                    </div>

                                    {/* 2x2 KPI Grid */}
                                    <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                        {gridStats.map((stat) => (
                                            <div
                                                key={stat.label}
                                                className="rounded-xl border border-white/10 bg-[#0c0f0c] p-4"
                                            >
                                                <p className="text-xs text-zinc-400">{stat.label}</p>
                                                <p
                                                    dir="ltr"
                                                    className="mt-1.5 font-mono text-2xl font-black tracking-tight text-white tabular-nums"
                                                >
                                                    {stat.value}
                                                </p>
                                                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                                                    {stat.hasPill ? (
                                                        <>
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#A8FF35]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A8FF35]">
                                                                <TrendingUp className="h-2.5 w-2.5" />
                                                                {stat.delta}
                                                            </span>
                                                            <span className="text-zinc-400">{stat.note}</span>
                                                        </>
                                                    ) : (
                                                        <span className="text-[#A8FF35]/90">{stat.note}</span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Full-width Saves Card + Sparkline */}
                                    {metrics?.saves && (
                                        <div className="mt-3.5 rounded-xl border border-white/10 bg-[#0c0f0c] p-4">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <p className="text-xs text-zinc-400">
                                                        {isRtl ? 'الحفظ' : 'Saves'}
                                                    </p>
                                                    <p
                                                        dir="ltr"
                                                        className="mt-1 font-mono text-2xl font-black tracking-tight text-white tabular-nums"
                                                    >
                                                        {metrics.saves}
                                                    </p>
                                                </div>
                                                <Bookmark className="h-4 w-4 text-zinc-400" />
                                            </div>
                                            <SavesSparkline />
                                        </div>
                                    )}
                                </div>

                                {/* Bottom Engagement Summary Bar */}
                                {metrics?.engagementRate && (
                                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0c0f0c] px-4 py-3 text-xs">
                                        <span className="inline-flex items-center gap-2 font-semibold text-white">
                                            <TrendingUp className="h-3.5 w-3.5 text-[#A8FF35]" />
                                            <span>{metrics.engagementRate}</span>
                                        </span>
                                        {metrics?.benchmarkNote && (
                                            <span className="text-[11px] text-zinc-400">
                                                {metrics.benchmarkNote}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}

export default SocialCampaignBlock;
