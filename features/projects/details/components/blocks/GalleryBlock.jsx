'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
    Camera,
    ChevronLeft,
    ChevronRight,
    Info,
    Maximize2,
    RotateCcw,
    X,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';

const ASPECT_MAP = {
    '16/9': 'aspect-video',
    '4/3': 'aspect-[4/3]',
    '3/4': 'aspect-[3/4]',
    square: 'aspect-square',
    wide: 'aspect-[16/9]',
    portrait: 'aspect-[4/5]',
};

// Bento span presets cycled automatically if an item doesn't specify `span`
const BENTO_PATTERN = [
    'md:col-span-2 md:row-span-2 min-h-[280px] md:min-h-[420px]', // hero wide/tall
    'md:col-span-1 md:row-span-1 min-h-[200px]',                    // square
    'md:col-span-1 md:row-span-1 min-h-[200px]',                    // square
    'md:col-span-1 md:row-span-2 min-h-[280px] md:min-h-[420px]',   // portrait
    'md:col-span-2 md:row-span-1 min-h-[220px]',                    // wide
];

const SPAN_CLASS_MAP = {
    wide: 'md:col-span-2 md:row-span-1 min-h-[220px]',
    tall: 'md:col-span-1 md:row-span-2 min-h-[300px] md:min-h-[420px]',
    featured: 'md:col-span-2 md:row-span-2 min-h-[300px] md:min-h-[420px]',
    square: 'md:col-span-1 md:row-span-1 min-h-[200px]',
};

const COLUMNS_MAP = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'sm:grid-cols-2 lg:grid-cols-4',
};

const MASONRY_COLS_MAP = {
    2: 'columns-1 sm:columns-2',
    3: 'columns-1 sm:columns-2 lg:columns-3',
    4: 'columns-1 sm:columns-2 lg:columns-4',
};

export function GalleryBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        layout = 'bento',      // 'bento' | 'masonry' | 'grid'
        columns = 3,           // 2 | 3 | 4
        aspectRatio = '16/9',
        showCaptions = true,
        showMetaBadges = true,
        enableLightbox = true,
    } = ui;

    const { eyebrow, heading, description, images = [] } = content;

    const [activeIndex, setActiveIndex] = useState(null);
    const [zoom, setZoom] = useState(1);
    const [showInfo, setShowInfo] = useState(true);

    const isOpen = activeIndex !== null && images[activeIndex];
    const activeImage = isOpen ? images[activeIndex] : null;

    const closeLightbox = useCallback(() => {
        setActiveIndex(null);
        setZoom(1);
    }, []);

    const goNext = useCallback(() => {
        if (images.length === 0) return;
        setZoom(1);
        setActiveIndex((prev) => (prev + 1) % images.length);
    }, [images.length]);

    const goPrev = useCallback(() => {
        if (images.length === 0) return;
        setZoom(1);
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
    }, [images.length]);

    const zoomIn = useCallback(() => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1))), []);
    const zoomOut = useCallback(() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1))), []);
    const resetZoom = useCallback(() => setZoom(1), []);

    // Keyboard navigation & body scroll lock
    useEffect(() => {
        if (!isOpen) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                closeLightbox();
            } else if (e.key === 'ArrowRight') {
                isRtl ? goPrev() : goNext();
            } else if (e.key === 'ArrowLeft') {
                isRtl ? goNext() : goPrev();
            } else if (e.key === '+' || e.key === '=') {
                zoomIn();
            } else if (e.key === '-') {
                zoomOut();
            } else if (e.key === '0') {
                resetZoom();
            } else if (e.key.toLowerCase() === 'i') {
                setShowInfo((v) => !v);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, isRtl, closeLightbox, goNext, goPrev, zoomIn, zoomOut, resetZoom]);

    if (!Array.isArray(images) || images.length === 0) return null;

    const gridCols = COLUMNS_MAP[columns] || COLUMNS_MAP[3];
    const masonryCols = MASONRY_COLS_MAP[columns] || MASONRY_COLS_MAP[3];
    const defaultAspect = ASPECT_MAP[aspectRatio] || ASPECT_MAP['16/9'];

    const renderTile = (img, idx, wrapperClass, aspectClass) => {
        const metaEntries = img.meta ? Object.entries(img.meta).filter(([, v]) => Boolean(v)) : [];

        return (
            <figure
                key={`${img.src}-${idx}`}
                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#101410] transition-colors hover:border-[#b6f04a]/40 ${wrapperClass}`}
            >
                <button
                    type="button"
                    disabled={!enableLightbox}
                    onClick={() => enableLightbox && setActiveIndex(idx)}
                    aria-label={img.alt || img.caption || `Open image ${idx + 1}`}
                    className={`relative block w-full overflow-hidden text-start ${enableLightbox ? 'cursor-zoom-in' : 'cursor-default'
                        } ${aspectClass || 'h-full w-full'}`}
                >
                    <Image
                        src={img.src}
                        alt={img.alt || img.caption || `Gallery image ${idx + 1}`}
                        fill={Boolean(aspectClass || layout === 'bento')}
                        width={!aspectClass && layout === 'masonry' ? img.width || 1200 : undefined}
                        height={!aspectClass && layout === 'masonry' ? img.height || 900 : undefined}
                        className={`transition-transform duration-500 group-hover:scale-[1.03] ${layout === 'masonry' && !aspectClass
                                ? 'h-auto w-full object-cover'
                                : 'object-cover'
                            }`}
                    />

                    {/* Subtle hover scrim + expand icon */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0c0a]/85 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />

                    {enableLightbox && (
                        <span className="pointer-events-none absolute top-3 end-3 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#0a0c0a]/75 text-zinc-200 opacity-0 backdrop-blur-md transition-all group-hover:opacity-100">
                            <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                    )}

                    {/* Caption + optional tool badge overlay */}
                    {(showCaptions && img.caption) || (showMetaBadges && metaEntries.length > 0) ? (
                        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
                            {showMetaBadges && metaEntries.length > 0 && (
                                <div className="mb-1.5 flex flex-wrap gap-1.5">
                                    {metaEntries.slice(0, 2).map(([key, value]) => (
                                        <span
                                            key={key}
                                            className="rounded-md border border-white/15 bg-[#0a0c0a]/75 px-2 py-0.5 font-mono text-[10px] text-[#b6f04a] backdrop-blur-md"
                                        >
                                            {value}
                                        </span>
                                    ))}
                                </div>
                            )}
                            {showCaptions && img.caption && (
                                <p className="line-clamp-2 text-xs leading-snug font-medium text-zinc-100 sm:text-sm">
                                    {img.caption}
                                </p>
                            )}
                        </figcaption>
                    ) : null}
                </button>
            </figure>
        );
    };

    const activeMetaEntries = activeImage?.meta
        ? Object.entries(activeImage.meta).filter(([, v]) => Boolean(v))
        : [];

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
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

            {/* Layout Switcher */}
            {layout === 'bento' ? (
                <div className="grid auto-rows-[minmax(200px,auto)] grid-cols-1 gap-4 md:grid-cols-3">
                    {images.map((img, idx) => {
                        const spanClass =
                            SPAN_CLASS_MAP[img.span] ||
                            BENTO_PATTERN[idx % BENTO_PATTERN.length];
                        return renderTile(img, idx, spanClass, null);
                    })}
                </div>
            ) : layout === 'masonry' ? (
                <div className={`${masonryCols} gap-4 space-y-4`}>
                    {images.map((img, idx) =>
                        renderTile(img, idx, 'break-inside-avoid', null)
                    )}
                </div>
            ) : (
                <div className={`grid grid-cols-1 gap-4 ${gridCols}`}>
                    {images.map((img, idx) => {
                        const tileAspect = ASPECT_MAP[img.aspect] || defaultAspect;
                        return renderTile(img, idx, '', tileAspect);
                    })}
                </div>
            )}

            {/* Lightbox Modal */}
            {isOpen && activeImage && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeImage.alt || activeImage.caption || 'Image lightbox'}
                    className="fixed inset-0 z-50 flex flex-col bg-[#060806]/95 backdrop-blur-xl"
                >
                    {/* Top Toolbar */}
                    <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
                        <div className="flex items-center gap-3">
                            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs font-semibold text-zinc-300 tabular-nums">
                                {activeIndex + 1} / {images.length}
                            </span>
                            {activeImage.caption && (
                                <p className="hidden truncate text-sm font-medium text-zinc-200 sm:block">
                                    {activeImage.caption}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={zoomOut}
                                disabled={zoom <= 1}
                                aria-label="Zoom out"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ZoomOut className="h-4 w-4" />
                            </button>
                            <span className="min-w-[44px] text-center font-mono text-xs text-zinc-300 tabular-nums">
                                {Math.round(zoom * 100)}%
                            </span>
                            <button
                                type="button"
                                onClick={zoomIn}
                                disabled={zoom >= 3}
                                aria-label="Zoom in"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ZoomIn className="h-4 w-4" />
                            </button>
                            {zoom > 1 && (
                                <button
                                    type="button"
                                    onClick={resetZoom}
                                    aria-label="Reset zoom"
                                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                                >
                                    <RotateCcw className="h-4 w-4" />
                                </button>
                            )}
                            {activeMetaEntries.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setShowInfo((v) => !v)}
                                    aria-label="Toggle image metadata"
                                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-colors ${showInfo
                                            ? 'border-[#b6f04a]/50 bg-[#b6f04a]/15 text-[#b6f04a]'
                                            : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:text-white'
                                        }`}
                                >
                                    <Info className="h-4 w-4" />
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={closeLightbox}
                                aria-label="Close lightbox"
                                className="ms-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-white transition-colors hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Main Stage */}
                    <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-8">
                        {/* Prev Button */}
                        {images.length > 1 && (
                            <button
                                type="button"
                                onClick={goPrev}
                                aria-label={isRtl ? 'الصورة السابقة' : 'Previous image'}
                                className="absolute start-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#0a0c0a]/80 text-white backdrop-blur-md transition-colors hover:border-[#b6f04a] hover:text-[#b6f04a] sm:start-6"
                            >
                                <ChevronLeft className="h-5 w-5 rtl:-scale-x-100" />
                            </button>
                        )}

                        {/* Zoomable Image Frame */}
                        <div
                            onDoubleClick={() => (zoom > 1 ? resetZoom() : setZoom(2))}
                            className={`relative flex max-h-full max-w-full items-center justify-center overflow-auto ${zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
                                }`}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={activeImage.src}
                                alt={activeImage.alt || activeImage.caption || 'Preview'}
                                style={{
                                    transform: `scale(${zoom})`,
                                    transformOrigin: 'center center',
                                }}
                                className="max-h-[72vh] w-auto rounded-2xl object-contain shadow-2xl transition-transform duration-200 select-none"
                            />
                        </div>

                        {/* Next Button */}
                        {images.length > 1 && (
                            <button
                                type="button"
                                onClick={goNext}
                                aria-label={isRtl ? 'الصورة التالية' : 'Next image'}
                                className="absolute end-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#0a0c0a]/80 text-white backdrop-blur-md transition-colors hover:border-[#b6f04a] hover:text-[#b6f04a] sm:end-6"
                            >
                                <ChevronRight className="h-5 w-5 rtl:-scale-x-100" />
                            </button>
                        )}
                    </div>

                    {/* Footer: Caption + EXIF / Tool Metadata */}
                    {(activeImage.caption || (showInfo && activeMetaEntries.length > 0)) && (
                        <div className="border-t border-white/10 bg-[#101410]/95 px-4 py-3.5 sm:px-6">
                            <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-zinc-200">
                                    {activeImage.caption || activeImage.alt}
                                </p>

                                {showInfo && activeMetaEntries.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Camera className="h-3.5 w-3.5 shrink-0 text-[#b6f04a]" />
                                        {activeMetaEntries.map(([key, value]) => (
                                            <span
                                                key={key}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px]"
                                            >
                                                <span className="text-zinc-500 uppercase">{key}:</span>
                                                <span className="text-zinc-200">{value}</span>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default GalleryBlock;
