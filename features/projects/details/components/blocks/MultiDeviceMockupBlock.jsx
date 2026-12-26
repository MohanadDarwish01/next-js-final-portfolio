'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Layers, Monitor, Smartphone, Tablet } from 'lucide-react';

const DEVICES = [
    { id: 'desktop', icon: Monitor, labelEn: 'Desktop', labelAr: 'سطح المكتب' },
    { id: 'tablet', icon: Tablet, labelEn: 'Tablet', labelAr: 'تابلت' },
    { id: 'mobile', icon: Smartphone, labelEn: 'Mobile', labelAr: 'موبايل' },
];

export function MultiDeviceMockupBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        defaultMode = 'switcher',  // 'switcher' | 'layered'
        defaultDevice = 'desktop', // 'desktop' | 'tablet' | 'mobile'
        allowModeSwitch = true,
        showDeviceLabels = true,
        showUrlBar = true,
    } = ui;

    const {
        eyebrow,
        heading,
        description,
        displayUrl = 'pulsecommerce.app/dashboard',
        desktopImage,
        tabletImage,
        mobileImage,
        desktopAlt,
        tabletAlt,
        mobileAlt,
    } = content;

    const [mode, setMode] = useState(defaultMode);
    const [activeDevice, setActiveDevice] = useState(defaultDevice);

    // Fallback to desktopImage if tablet/mobile aren't provided separately
    const resolvedDesktop = desktopImage || tabletImage || mobileImage;
    const resolvedTablet = tabletImage || desktopImage || mobileImage;
    const resolvedMobile = mobileImage || tabletImage || desktopImage;

    if (!resolvedDesktop) return null;

    const imageByDevice = {
        desktop: { src: resolvedDesktop, alt: desktopAlt || (isRtl ? 'عرض سطح المكتب' : 'Desktop view') },
        tablet: { src: resolvedTablet, alt: tabletAlt || (isRtl ? 'عرض التابلت' : 'Tablet view') },
        mobile: { src: resolvedMobile, alt: mobileAlt || (isRtl ? 'عرض الموبايل' : 'Mobile view') },
    };

    const currentMedia = imageByDevice[activeDevice] || imageByDevice.desktop;

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header + Controls */}
            <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                {(eyebrow || heading || description) && (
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
                )}

                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {mode === 'switcher' && (
                        <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#101410] p-1">
                            {DEVICES.map(({ id, icon: Icon, labelEn, labelAr }) => {
                                const isActive = activeDevice === id;
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => setActiveDevice(id)}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${isActive
                                                ? 'bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_16px_-4px_rgba(182,240,74,0.65)]'
                                                : 'text-zinc-400 hover:text-white'
                                            }`}
                                    >
                                        <Icon className="h-3.5 w-3.5" />
                                        {showDeviceLabels && (
                                            <span className="hidden sm:inline">
                                                {isRtl ? labelAr : labelEn}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {allowModeSwitch && (
                        <button
                            type="button"
                            onClick={() =>
                                setMode((m) => (m === 'switcher' ? 'layered' : 'switcher'))
                            }
                            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors ${mode === 'layered'
                                    ? 'border-[#b6f04a]/50 bg-[#b6f04a]/15 text-[#b6f04a]'
                                    : 'border-white/10 bg-[#101410] text-zinc-300 hover:border-white/25 hover:text-white'
                                }`}
                        >
                            <Layers className="h-3.5 w-3.5" />
                            <span>
                                {mode === 'layered'
                                    ? isRtl
                                        ? 'وضع التبديل'
                                        : 'Single Frame'
                                    : isRtl
                                        ? 'عرض الأجهزة معاً'
                                        : 'All Devices'}
                            </span>
                        </button>
                    )}
                </div>
            </div>

            {/* Stage Canvas */}
            <div className="relative isolate flex min-h-[420px] items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(182,240,74,0.12),transparent_65%),#0d100d] px-4 py-10 sm:min-h-[520px] sm:px-8 sm:py-14">
                {mode === 'switcher' ? (
                    /* SINGLE MORPHING FRAME */
                    <div
                        className={`relative w-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${activeDevice === 'desktop'
                                ? 'max-w-5xl rounded-2xl border border-white/15 bg-[#121612] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9)]'
                                : activeDevice === 'tablet'
                                    ? 'max-w-[680px] rounded-[2rem] border-[6px] border-[#1c211c] bg-[#121612] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9)]'
                                    : 'max-w-[300px] rounded-[2.6rem] border-[8px] border-[#1c211c] bg-[#121612] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9)]'
                            }`}
                    >
                        {/* Top Shell Chrome */}
                        {activeDevice === 'desktop' && (
                            <div
                                dir="ltr"
                                className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#161b16] px-4 py-2.5"
                            >
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                                </div>
                                {showUrlBar && (
                                    <div className="mx-auto max-w-sm flex-1 truncate rounded-md border border-white/10 bg-[#0a0c0a]/80 px-3 py-1 text-center font-mono text-[10px] text-zinc-400">
                                        {displayUrl}
                                    </div>
                                )}
                                <div className="w-10" />
                            </div>
                        )}

                        {activeDevice === 'tablet' && (
                            <div className="flex justify-center py-2.5">
                                <span className="h-2 w-2 rounded-full bg-zinc-700" />
                            </div>
                        )}

                        {activeDevice === 'mobile' && (
                            <div className="flex justify-center pt-3 pb-2">
                                <span className="h-5 w-20 rounded-full bg-[#0a0c0a] ring-1 ring-white/10" />
                            </div>
                        )}

                        {/* Viewport Screen */}
                        <div
                            className={`relative w-full overflow-hidden bg-[#0a0c0a] transition-all duration-500 ${activeDevice === 'desktop'
                                    ? 'aspect-video rounded-b-2xl'
                                    : activeDevice === 'tablet'
                                        ? 'aspect-[4/3] rounded-[1.25rem]'
                                        : 'aspect-[9/19] rounded-[1.8rem]'
                                }`}
                        >
                            <Image
                                src={currentMedia.src}
                                alt={currentMedia.alt}
                                fill
                                priority
                                className="object-cover object-top transition-opacity duration-300"
                            />
                        </div>

                        {/* Bottom Shell Home Indicator for Tablet / Mobile */}
                        {activeDevice !== 'desktop' && (
                            <div className="flex justify-center py-2.5">
                                <span className="h-1 w-24 rounded-full bg-white/20" />
                            </div>
                        )}
                    </div>
                ) : (
                    /* LAYERED ALL-DEVICES STAGE */
                    <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-6 lg:block lg:h-[460px]">
                        {/* Desktop Shell (Center Back) */}
                        <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#121612] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)] lg:mx-auto">
                            <div
                                dir="ltr"
                                className="flex items-center gap-2 border-b border-white/10 bg-[#161b16] px-4 py-2"
                            >
                                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                                {showUrlBar && (
                                    <span className="ms-3 truncate rounded bg-[#0a0c0a]/80 px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                                        {displayUrl}
                                    </span>
                                )}
                            </div>
                            <div className="relative aspect-video w-full bg-[#0a0c0a]">
                                <Image
                                    src={resolvedDesktop}
                                    alt={desktopAlt || 'Desktop mockup'}
                                    fill
                                    className="object-cover object-top"
                                />
                            </div>
                        </div>

                        {/* Tablet Shell (Start / Bottom Overlay) */}
                        <div className="w-full max-w-[300px] overflow-hidden rounded-[1.75rem] border-[5px] border-[#1f241f] bg-[#121612] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.95)] lg:absolute lg:bottom-0 lg:start-2 lg:w-[270px]">
                            <div className="flex justify-center py-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
                            </div>
                            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#0a0c0a]">
                                <Image
                                    src={resolvedTablet}
                                    alt={tabletAlt || 'Tablet mockup'}
                                    fill
                                    className="object-cover object-top"
                                />
                            </div>
                            <div className="flex justify-center py-1.5">
                                <span className="h-1 w-14 rounded-full bg-white/20" />
                            </div>
                        </div>

                        {/* Mobile Shell (End / Bottom Overlay) */}
                        <div className="w-[180px] overflow-hidden rounded-[2rem] border-[6px] border-[#1f241f] bg-[#121612] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.95)] lg:absolute lg:end-4 lg:bottom-0 lg:w-[175px]">
                            <div className="flex justify-center py-2">
                                <span className="h-3.5 w-14 rounded-full bg-[#0a0c0a] ring-1 ring-white/10" />
                            </div>
                            <div className="relative aspect-[9/19] w-full overflow-hidden rounded-[1.25rem] bg-[#0a0c0a]">
                                <Image
                                    src={resolvedMobile}
                                    alt={mobileAlt || 'Mobile mockup'}
                                    fill
                                    className="object-cover object-top"
                                />
                            </div>
                            <div className="flex justify-center py-2">
                                <span className="h-1 w-12 rounded-full bg-white/20" />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

export default MultiDeviceMockupBlock;
