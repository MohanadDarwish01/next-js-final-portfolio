'use client';

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import { MoveHorizontal, MoveVertical } from 'lucide-react';

const ASPECT_MAP = {
    '16/9': 'aspect-video',
    '21/9': 'aspect-[21/9]',
    '4/3': 'aspect-[4/3]',
    square: 'aspect-square',
};

export function BeforeAfterBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        orientation = 'horizontal', // 'horizontal' | 'vertical'
        aspectRatio = '16/9',
        initialPosition = 50,       // 0 to 100
        showLabels = true,
        showHandleHint = true,
    } = ui;

    const {
        eyebrow,
        heading,
        description,
        beforeImage,
        beforeAlt,
        beforeLabel,
        afterImage,
        afterAlt,
        afterLabel,
    } = content;

    const containerRef = useRef(null);
    const [position, setPosition] = useState(
        Math.min(100, Math.max(0, Number(initialPosition) || 50))
    );
    const [isDragging, setIsDragging] = useState(false);

    const isHorizontal = orientation === 'horizontal';
    const aspectClass = ASPECT_MAP[aspectRatio] || ASPECT_MAP['16/9'];

    const updatePosition = useCallback(
        (clientX, clientY) => {
            const el = containerRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();

            const rawPercent = isHorizontal
                ? ((clientX - rect.left) / rect.width) * 100
                : ((clientY - rect.top) / rect.height) * 100;

            setPosition(Math.min(100, Math.max(0, rawPercent)));
        },
        [isHorizontal]
    );

    const handlePointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsDragging(true);
        updatePosition(e.clientX, e.clientY);
    };

    const handlePointerMove = (e) => {
        if (!isDragging) return;
        updatePosition(e.clientX, e.clientY);
    };

    const handlePointerUp = (e) => {
        if (isDragging) {
            e.currentTarget.releasePointerCapture(e.pointerId);
            setIsDragging(false);
        }
    };

    const handleKeyDown = (e) => {
        const step = e.shiftKey ? 10 : 3;
        if (isHorizontal) {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setPosition((p) => Math.max(0, p - step));
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setPosition((p) => Math.min(100, p + step));
            }
        } else {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setPosition((p) => Math.max(0, p - step));
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setPosition((p) => Math.min(100, p + step));
            }
        }
    };

    if (!beforeImage || !afterImage) return null;

    // Clip-path keeps both images perfectly stacked without stretching/squishing
    const afterClipPath = isHorizontal
        ? `inset(0 0 0 ${position}%)`
        : `inset(${position}% 0 0 0)`;

    const resolvedBeforeLabel = beforeLabel || (isRtl ? 'قبل' : 'Before');
    const resolvedAfterLabel = afterLabel || (isRtl ? 'بعد' : 'After');

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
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

                    {showHandleHint && (
                        <p className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11px] text-zinc-400 rtl:font-sans">
                            {isHorizontal ? (
                                <MoveHorizontal className="h-3.5 w-3.5 text-[#b6f04a]" />
                            ) : (
                                <MoveVertical className="h-3.5 w-3.5 text-[#b6f04a]" />
                            )}
                            <span>
                                {isRtl
                                    ? 'اسحب الفاصل للمقارنة'
                                    : 'Drag divider to compare'}
                            </span>
                        </p>
                    )}
                </div>
            )}

            {/* Comparison Container (forced LTR internally so drag math always aligns with pointer) */}
            <div
                ref={containerRef}
                dir="ltr"
                role="slider"
                tabIndex={0}
                aria-label={heading || 'Before and after image comparison'}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(position)}
                aria-orientation={isHorizontal ? 'horizontal' : 'vertical'}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={handleKeyDown}
                className={`group relative w-full touch-none select-none overflow-hidden rounded-3xl border border-white/10 bg-[#101410] outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a] ${aspectClass} ${isHorizontal ? 'cursor-ew-resize' : 'cursor-ns-resize'
                    }`}
            >
                {/* Base Layer: Before Image */}
                <Image
                    src={beforeImage}
                    alt={beforeAlt || resolvedBeforeLabel}
                    fill
                    draggable={false}
                    className="pointer-events-none object-cover"
                />

                {/* Top Clipped Layer: After Image */}
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{ clipPath: afterClipPath }}
                >
                    <Image
                        src={afterImage}
                        alt={afterAlt || resolvedAfterLabel}
                        fill
                        draggable={false}
                        className="object-cover"
                    />
                </div>

                {/* Before / After Corner Labels */}
                {showLabels && (
                    <>
                        <span
                            className={`pointer-events-none absolute rounded-full border border-white/15 bg-[#0a0c0a]/80 px-3 py-1 font-mono text-[11px] font-semibold text-zinc-200 backdrop-blur-md rtl:font-sans ${isHorizontal ? 'top-4 left-4' : 'top-4 left-4'
                                }`}
                        >
                            {resolvedBeforeLabel}
                        </span>
                        <span
                            className={`pointer-events-none absolute rounded-full border border-[#b6f04a]/40 bg-[#0a0c0a]/85 px-3 py-1 font-mono text-[11px] font-semibold text-[#b6f04a] backdrop-blur-md rtl:font-sans ${isHorizontal ? 'top-4 right-4' : 'bottom-4 left-4'
                                }`}
                        >
                            {resolvedAfterLabel}
                        </span>
                    </>
                )}

                {/* Split Line & Draggable Handle */}
                <div
                    className={`pointer-events-none absolute bg-[#b6f04a] shadow-[0_0_16px_rgba(182,240,74,0.85)] ${isHorizontal
                            ? 'inset-y-0 w-0.5 -translate-x-1/2'
                            : 'inset-x-0 h-0.5 -translate-y-1/2'
                        }`}
                    style={
                        isHorizontal
                            ? { left: `${position}%` }
                            : { top: `${position}%` }
                    }
                >
                    <div
                        className={`absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#0a0c0a] bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_24px_rgba(182,240,74,0.6)] transition-transform ${isDragging ? 'scale-110' : 'group-hover:scale-105'
                            }`}
                    >
                        {isHorizontal ? (
                            <MoveHorizontal className="h-5 w-5" />
                        ) : (
                            <MoveVertical className="h-5 w-5" />
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default BeforeAfterBlock;
