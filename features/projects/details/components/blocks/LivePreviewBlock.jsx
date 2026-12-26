'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
    ExternalLink,
    Globe,
    Maximize2,
    Minimize2,
    Monitor,
    Play,
    RotateCw,
    ShieldAlert,
    ShieldCheck,
    Smartphone,
    Tablet,
} from 'lucide-react';

const VIEWPORTS = [
    { id: 'desktop', widthClass: 'w-full', icon: Monitor, labelEn: 'Desktop', labelAr: 'سطح المكتب' },
    { id: 'tablet', widthClass: 'max-w-[768px]', icon: Tablet, labelEn: 'Tablet', labelAr: 'تابلت' },
    { id: 'mobile', widthClass: 'max-w-[390px]', icon: Smartphone, labelEn: 'Mobile', labelAr: 'موبايل' },
];

export function LivePreviewBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        defaultViewport = 'desktop', // 'desktop' | 'tablet' | 'mobile'
        allowEmbed = true,           // true -> open directly in iframe | false -> show explanation screen
        requireClickToLoad = false,  // only applies when allowEmbed is true
        showViewportSwitcher = true,
        showReload = true,
        showFullscreen = true,
        height = 640,
        sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups',
    } = ui;

    const {
        eyebrow,
        heading,
        description,
        url,
        displayUrl,
        fallbackImage,
        fallbackAlt,
        launchLabel,
        externalLabel,
        blockedTitle,
        blockedDescription,
    } = content;

    const stageRef = useRef(null);

    const [viewport, setViewport] = useState(defaultViewport);
    const [hasStarted, setHasStarted] = useState(allowEmbed && !requireClickToLoad);
    const [isLoading, setIsLoading] = useState(allowEmbed && !requireClickToLoad);
    const [isBlocked, setIsBlocked] = useState(!allowEmbed);
    const [reloadKey, setReloadKey] = useState(0);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const handleFsChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };
        document.addEventListener('fullscreenchange', handleFsChange);
        return () => document.removeEventListener('fullscreenchange', handleFsChange);
    }, []);

    // Safety timeout: if an embeddable URL never fires `load`, surface the explanation screen
    useEffect(() => {
        if (!allowEmbed || !hasStarted || !isLoading || isBlocked) return;
        const timer = setTimeout(() => {
            setIsLoading(false);
            setIsBlocked(true);
        }, 12000);
        return () => clearTimeout(timer);
    }, [allowEmbed, hasStarted, isLoading, isBlocked, reloadKey]);

    if (!url) return null;

    const currentViewport = VIEWPORTS.find((v) => v.id === viewport) || VIEWPORTS[0];
    const shownUrl = displayUrl || url.replace(/^https?:\/\//, '');

    const startPreview = () => {
        if (!allowEmbed) {
            setIsBlocked(true);
            return;
        }
        setIsBlocked(false);
        setHasStarted(true);
        setIsLoading(true);
    };

    const handleReload = () => {
        if (!allowEmbed) return;
        if (!hasStarted) {
            startPreview();
            return;
        }
        setIsBlocked(false);
        setIsLoading(true);
        setReloadKey((k) => k + 1);
    };

    const toggleFullscreen = () => {
        const el = stageRef.current;
        if (!el) return;
        if (!document.fullscreenElement) {
            el.requestFullscreen?.().catch(() => { });
        } else {
            document.exitFullscreen?.().catch(() => { });
        }
    };

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            {(eyebrow || heading || description) && (
                <div className="mb-8 max-w-2xl">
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
            )}

            {/* Browser Chrome Shell */}
            <div
                ref={stageRef}
                className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#101410] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.9)]"
            >
                {/* Top Chrome Bar (forced LTR for browser chrome ergonomics) */}
                <div
                    dir="ltr"
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#151a15] px-4 py-3"
                >
                    {/* Left: Traffic lights + Reload */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                        </div>

                        {showReload && allowEmbed && (
                            <button
                                type="button"
                                onClick={handleReload}
                                aria-label={isRtl ? 'إعادة التحميل' : 'Reload preview'}
                                title={isRtl ? 'إعادة التحميل' : 'Reload preview'}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                            >
                                <RotateCw
                                    className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                                />
                            </button>
                        )}
                    </div>

                    {/* Center: URL Bar */}
                    <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-white/10 bg-[#0a0c0a]/80 px-3 py-1.5 sm:max-w-md">
                        {isBlocked ? (
                            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        ) : (
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#b6f04a]" />
                        )}
                        <span className="truncate font-mono text-[11px] text-zinc-300">
                            {shownUrl}
                        </span>
                    </div>

                    {/* Right: Viewport Switcher + Fullscreen + External Link */}
                    <div className="flex items-center gap-2">
                        {showViewportSwitcher && !isBlocked && (
                            <div className="inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-[#0a0c0a]/70 p-0.5">
                                {VIEWPORTS.map(({ id, icon: Icon, labelEn, labelAr }) => {
                                    const isActive = viewport === id;
                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            onClick={() => setViewport(id)}
                                            title={isRtl ? labelAr : labelEn}
                                            aria-label={isRtl ? labelAr : labelEn}
                                            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors ${isActive
                                                    ? 'bg-[#b6f04a] text-[#0a0c0a]'
                                                    : 'text-zinc-400 hover:text-white'
                                                }`}
                                        >
                                            <Icon className="h-3.5 w-3.5" />
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {showFullscreen && !isBlocked && (
                            <button
                                type="button"
                                onClick={toggleFullscreen}
                                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                                aria-label="Toggle fullscreen"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                            >
                                {isFullscreen ? (
                                    <Minimize2 className="h-3.5 w-3.5" />
                                ) : (
                                    <Maximize2 className="h-3.5 w-3.5" />
                                )}
                            </button>
                        )}

                        <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            title={externalLabel || (isRtl ? 'فتح في نافذة جديدة' : 'Open externally')}
                            aria-label={externalLabel || (isRtl ? 'فتح في نافذة جديدة' : 'Open externally')}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                        >
                            <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                    </div>
                </div>

                {/* Viewport Stage */}
                <div
                    className={`relative flex w-full flex-1 justify-center overflow-hidden bg-[#080a08] ${viewport === 'desktop' || isBlocked ? 'p-0' : 'p-4 sm:p-6'
                        }`}
                    style={{
                        minHeight: isFullscreen ? 'calc(100vh - 58px)' : `${height}px`,
                    }}
                >
                    <div
                        className={`relative h-full w-full overflow-hidden bg-[#0a0c0a] transition-all duration-300 ${isBlocked ? 'w-full' : currentViewport.widthClass
                            } ${viewport !== 'desktop' && !isBlocked
                                ? 'rounded-2xl border border-white/15 shadow-2xl'
                                : ''
                            }`}
                        style={{
                            height: isFullscreen ? 'calc(100vh - 58px)' : `${height}px`,
                        }}
                    >
                        {/* State 1: Optional Click-to-Load Guard (when allowEmbed is true) */}
                        {allowEmbed && !hasStarted && !isBlocked && (
                            <div className="relative flex h-full w-full items-center justify-center">
                                {fallbackImage && (
                                    <Image
                                        src={fallbackImage}
                                        alt={fallbackAlt || heading || 'Website preview'}
                                        fill
                                        className="object-cover object-top opacity-40"
                                    />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c0a] via-[#0a0c0a]/65 to-[#0a0c0a]/40" />

                                <div className="relative z-10 flex max-w-md flex-col items-center p-6 text-center">
                                    <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#b6f04a]/40 bg-[#b6f04a]/10 text-[#b6f04a]">
                                        <Globe className="h-6 w-6" />
                                    </span>
                                    <h3 className="text-lg font-bold text-white">
                                        {isRtl ? 'معاينة حية للموقع' : 'Interactive Live Preview'}
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                                        {isRtl
                                            ? 'اضغط لتحميل الموقع داخل الإطار المعزول، أو افتحه مباشرة في علامة تبويب جديدة.'
                                            : 'Click to load the live site inside this sandboxed frame, or open it directly in a new tab.'}
                                    </p>
                                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                                        <button
                                            type="button"
                                            onClick={startPreview}
                                            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#b6f04a] px-5 text-xs font-bold text-[#0a0c0a] shadow-[0_0_24px_-8px_rgba(182,240,74,0.65)] transition-transform hover:scale-[1.02]"
                                        >
                                            <Play className="h-3.5 w-3.5 fill-current" />
                                            <span>
                                                {launchLabel ||
                                                    (isRtl ? 'تشغيل المعاينة' : 'Load Live Preview')}
                                            </span>
                                        </button>
                                        <a
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                                        >
                                            <span>
                                                {externalLabel ||
                                                    (isRtl ? 'فتح الموقع' : 'Open Site')}
                                            </span>
                                            <ExternalLink className="h-3.5 w-3.5" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* State 2: Live Sandboxed iframe (when allowEmbed is true) */}
                        {allowEmbed && hasStarted && !isBlocked && (
                            <>
                                {isLoading && (
                                    <div className="absolute inset-0 z-10 flex flex-col justify-between bg-[#0f130f] p-6">
                                        <div className="h-8 w-1/3 animate-pulse rounded-lg bg-white/[0.06]" />
                                        <div className="my-6 grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
                                            <div className="animate-pulse rounded-2xl bg-white/[0.05] sm:col-span-2" />
                                            <div className="animate-pulse rounded-2xl bg-white/[0.04]" />
                                        </div>
                                        <div className="h-4 w-1/2 animate-pulse rounded bg-white/[0.05]" />
                                    </div>
                                )}

                                <iframe
                                    key={reloadKey}
                                    src={url}
                                    title={heading || 'Live website preview'}
                                    sandbox={sandbox}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    onLoad={() => setIsLoading(false)}
                                    onError={() => {
                                        setIsLoading(false);
                                        setIsBlocked(true);
                                    }}
                                    className="h-full w-full border-0 bg-white"
                                />
                            </>
                        )}

                        {/* State 3: Explanation Screen (when allowEmbed is false or blocked) */}
                        {isBlocked && (
                            <div className="relative flex h-full w-full items-center justify-center p-6">
                                {fallbackImage && (
                                    <Image
                                        src={fallbackImage}
                                        alt={fallbackAlt || heading || 'Fallback preview'}
                                        fill
                                        className="object-cover object-top opacity-25"
                                    />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c0a] via-[#0a0c0a]/80 to-[#0a0c0a]/70 backdrop-blur-[2px]" />

                                <div className="relative z-10 flex max-w-lg flex-col items-center rounded-3xl border border-white/10 bg-[#101410]/90 p-7 text-center shadow-2xl sm:p-9">
                                    <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-400">
                                        <ShieldAlert className="h-7 w-7" />
                                    </span>

                                    <h3 className="text-lg font-bold text-white sm:text-xl">
                                        {blockedTitle ||
                                            (isRtl
                                                ? 'لا يمكن عرض هذا الموقع داخل الإطار'
                                                : 'This site cannot open inside this window')}
                                    </h3>

                                    <p className="mt-2.5 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                                        {blockedDescription ||
                                            (isRtl
                                                ? 'يقوم هذا الموقع بتفعيل سياسات أمان المتصفح (مثل X-Frame-Options) لمنع تضمينه داخل مواقع أخرى حمايةً للمستخدمين. يمكنك فتحه مباشرة في علامة تبويب جديدة لاستعراض النسخة الحية الكاملة.'
                                                : 'For security, this website uses browser policies (X-Frame-Options / CSP) that prevent it from being embedded inside other pages. You can open it directly in a new tab to explore the full live experience.')}
                                    </p>

                                    <div className="mt-4 w-full rounded-xl border border-white/10 bg-[#0a0c0a]/80 px-4 py-2 font-mono text-[11px] text-zinc-400 truncate">
                                        {shownUrl}
                                    </div>

                                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                                        <a
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#b6f04a] px-6 text-xs font-bold text-[#0a0c0a] shadow-[0_0_24px_-8px_rgba(182,240,74,0.65)] transition-transform hover:scale-[1.02]"
                                        >
                                            <span>
                                                {externalLabel ||
                                                    (isRtl ? 'فتح الموقع في نافذة جديدة' : 'Open Live Site')}
                                            </span>
                                            <ExternalLink className="h-4 w-4 rtl:-scale-x-100" />
                                        </a>

                                        {allowEmbed && (
                                            <button
                                                type="button"
                                                onClick={handleReload}
                                                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                                            >
                                                <RotateCw className="h-4 w-4" />
                                                <span>{isRtl ? 'إعادة المحاولة' : 'Try Again'}</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default LivePreviewBlock;
