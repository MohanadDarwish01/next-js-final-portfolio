'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Maximize2,
    Pause,
    Play,
    Repeat,
    Volume2,
    VolumeX,
} from 'lucide-react';

const SPEED_OPTIONS = [1, 1.25, 1.5, 2];

const ASPECT_MAP = {
    '16/9': 'aspect-video',
    '21/9': 'aspect-[21/9]',
    '4/3': 'aspect-[4/3]',
};

function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const total = Math.floor(seconds);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
}

function parseTimestamp(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value !== 'string') return 0;
    const parts = value.split(':').map(Number);
    if (parts.length === 2 && parts.every(Number.isFinite)) {
        return parts[0] * 60 + parts[1];
    }
    if (parts.length === 3 && parts.every(Number.isFinite)) {
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    return 0;
}

export function VideoWalkthroughBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        aspectRatio = '16/9',
        showChapters = true,
        chaptersLayout = 'sidebar', // 'sidebar' | 'bottom'
        autoPlay = false,
        defaultMuted = true,
        defaultLoop = false,
        showSpeedControl = true,
        showLoopControl = true,
    } = ui;

    const {
        eyebrow,
        heading,
        description,
        videoUrl,
        posterImage,
        chapters = [],
    } = content;

    const videoRef = useRef(null);
    const containerRef = useRef(null);

    const [isPlaying, setIsPlaying] = useState(Boolean(autoPlay));
    const [isMuted, setIsMuted] = useState(Boolean(autoPlay || defaultMuted));
    const [isLooping, setIsLooping] = useState(Boolean(defaultLoop));
    const [playbackRate, setPlaybackRate] = useState(1);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [hasError, setHasError] = useState(false);

    // Sync duration & currentTime reliably (including cached videos)
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const syncTime = () => {
            setCurrentTime(video.currentTime || 0);
            if (Number.isFinite(video.duration) && video.duration > 0) {
                setDuration(video.duration);
            }
        };

        syncTime();
        video.addEventListener('loadedmetadata', syncTime);
        video.addEventListener('durationchange', syncTime);
        video.addEventListener('canplay', syncTime);
        video.addEventListener('timeupdate', syncTime);

        return () => {
            video.removeEventListener('loadedmetadata', syncTime);
            video.removeEventListener('durationchange', syncTime);
            video.removeEventListener('canplay', syncTime);
            video.removeEventListener('timeupdate', syncTime);
        };
    }, [videoUrl]);

    useEffect(() => {
        if (videoRef.current) videoRef.current.playbackRate = playbackRate;
    }, [playbackRate]);

    useEffect(() => {
        if (videoRef.current) videoRef.current.muted = isMuted;
    }, [isMuted]);

    useEffect(() => {
        if (videoRef.current) videoRef.current.loop = isLooping;
    }, [isLooping]);

    // Always keep exact chapter times/titles/descriptions from content.chapters
    const segments = useMemo(() => {
        const count = chapters.length;
        if (count === 0) return [];

        const parsed = chapters
            .map((ch, idx) => ({
                id: ch.id || `ch-${idx}`,
                title: ch.title,
                description: ch.description,
                timeLabel: ch.time || '0:00',
                seconds: parseTimestamp(ch.time ?? ch.seconds ?? 0),
            }))
            .sort((a, b) => a.seconds - b.seconds);

        const maxSec = parsed[parsed.length - 1].seconds;
        const effectiveDuration = duration > maxSec ? duration : maxSec || 1;

        return parsed.map((ch, idx) => {
            const startRatio = idx === 0 ? 0 : ch.seconds / effectiveDuration;
            const endRatio =
                idx < count - 1
                    ? parsed[idx + 1].seconds / effectiveDuration
                    : 1;

            return {
                ...ch,
                index: idx,
                startRatio,
                endRatio,
                startSeconds: idx === 0 ? 0 : ch.seconds,
                endSeconds: idx < count - 1 ? parsed[idx + 1].seconds : effectiveDuration,
            };
        });
    }, [chapters, duration]);

    const effectiveDuration = useMemo(() => {
        if (segments.length === 0) return duration;
        const maxSec = segments[segments.length - 1].startSeconds;
        return duration > maxSec ? duration : maxSec || 1;
    }, [duration, segments]);

    const progressRatio =
        effectiveDuration > 0 ? Math.min(1, Math.max(0, currentTime / effectiveDuration)) : 0;

    // Active chapter card strictly follows the exact segment start boundaries
    const activeChapterIndex = useMemo(() => {
        if (segments.length === 0) return -1;
        let active = 0;
        for (let i = 0; i < segments.length; i++) {
            if (currentTime >= segments[i].startSeconds) {
                active = i;
            }
        }
        return active;
    }, [currentTime, segments]);

    if (!videoUrl) return null;

    const aspectClass = ASPECT_MAP[aspectRatio] || ASPECT_MAP['16/9'];

    const togglePlay = () => {
        const video = videoRef.current;
        if (!video) return;
        if (video.paused) {
            video.play().catch(() => { });
            setIsPlaying(true);
        } else {
            video.pause();
            setIsPlaying(false);
        }
    };

    const seekTo = (seconds) => {
        const video = videoRef.current;
        if (!video) return;
        const safeDuration =
            Number.isFinite(video.duration) && video.duration > 0 ? video.duration : seconds;
        const target = Math.min(safeDuration, Math.max(0, seconds));
        video.currentTime = target;
        setCurrentTime(target);
        if (video.paused) {
            video.play().catch(() => { });
            setIsPlaying(true);
        }
    };

    const handleSegmentClick = (e, seg) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const localRatio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const targetSeconds = seg.startSeconds + localRatio * (seg.endSeconds - seg.startSeconds);
        seekTo(targetSeconds);
    };

    const cycleSpeed = () => {
        const idx = SPEED_OPTIONS.indexOf(playbackRate);
        setPlaybackRate(SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length]);
    };

    const toggleFullscreen = () => {
        const el = containerRef.current;
        if (!el) return;
        if (!document.fullscreenElement) {
            el.requestFullscreen?.().catch(() => { });
        } else {
            document.exitFullscreen?.().catch(() => { });
        }
    };

    const hasSidebar = showChapters && chaptersLayout === 'sidebar' && segments.length > 0;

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

            <div className={`grid grid-cols-1 gap-6 ${hasSidebar ? 'lg:grid-cols-12' : ''}`}>
                {/* Video Player Container */}
                <div
                    ref={containerRef}
                    className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-[#0a0c0a] ${hasSidebar ? 'lg:col-span-8' : ''
                        }`}
                >
                    <div className={`relative w-full ${aspectClass}`}>
                        <video
                            ref={videoRef}
                            src={videoUrl}
                            poster={posterImage}
                            preload="metadata"
                            playsInline
                            autoPlay={autoPlay}
                            muted={isMuted}
                            loop={isLooping}
                            onClick={togglePlay}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                            onError={() => setHasError(true)}
                            onLoadedMetadata={(e) => {
                                setHasError(false);
                                if (Number.isFinite(e.currentTarget.duration)) {
                                    setDuration(e.currentTarget.duration);
                                }
                            }}
                            className="h-full w-full cursor-pointer object-cover"
                        />

                        {hasError && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0c0a]/90 p-6 text-center">
                                <p className="text-sm font-semibold text-white">
                                    {isRtl ? 'تعذّر تحميل الفيديو' : 'Video failed to load'}
                                </p>
                                <p className="mt-1 max-w-sm text-xs text-zinc-400">{videoUrl}</p>
                            </div>
                        )}

                        {!isPlaying && !hasError && (
                            <button
                                type="button"
                                onClick={togglePlay}
                                aria-label={isRtl ? 'تشغيل الفيديو' : 'Play video'}
                                className="absolute inset-0 flex cursor-pointer items-center justify-center bg-[#0a0c0a]/35 transition-colors hover:bg-[#0a0c0a]/20"
                            >
                                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_32px_rgba(182,240,74,0.55)] transition-transform hover:scale-105">
                                    <Play className="h-6 w-6 translate-x-0.5 fill-current" />
                                </span>
                            </button>
                        )}
                    </div>

                    {/* Custom Chrome Control Bar (forced LTR for timeline scrubbing) */}
                    <div
                        dir="ltr"
                        className="border-t border-white/10 bg-[#101410]/95 px-4 pt-3 pb-3.5 backdrop-blur-md"
                    >
                        {/* Segmented Progress Bar matching exact chapter timestamps */}
                        {segments.length > 0 ? (
                            <div className="mb-3 flex w-full items-center gap-1.5">
                                {segments.map((seg) => {
                                    let fillPct = 0;
                                    if (progressRatio >= seg.endRatio) {
                                        fillPct = 100;
                                    } else if (progressRatio > seg.startRatio) {
                                        fillPct =
                                            ((progressRatio - seg.startRatio) /
                                                (seg.endRatio - seg.startRatio)) *
                                            100;
                                    }

                                    return (
                                        <button
                                            key={seg.id}
                                            type="button"
                                            title={`${seg.timeLabel} — ${seg.title}`}
                                            onClick={(e) => handleSegmentClick(e, seg)}
                                            style={{
                                                flexGrow: Math.max(0.05, seg.endRatio - seg.startRatio),
                                            }}
                                            className="relative h-2 basis-0 cursor-pointer overflow-hidden rounded-full bg-white/10 transition-all hover:h-2.5"
                                        >
                                            <div
                                                className="h-full rounded-full bg-[#b6f04a] transition-[width] duration-75"
                                                style={{ width: `${fillPct}%` }}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div
                                role="slider"
                                tabIndex={0}
                                aria-label="Video progress"
                                aria-valuemin={0}
                                aria-valuemax={Math.round(duration)}
                                aria-valuenow={Math.round(currentTime)}
                                onClick={(e) => {
                                    if (!duration) return;
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const ratio = Math.min(
                                        1,
                                        Math.max(0, (e.clientX - rect.left) / rect.width)
                                    );
                                    seekTo(ratio * duration);
                                }}
                                className="relative mb-3 h-2 w-full cursor-pointer overflow-hidden rounded-full bg-white/10"
                            >
                                <div
                                    className="h-full rounded-full bg-[#b6f04a] transition-[width] duration-75"
                                    style={{ width: `${progressRatio * 100}%` }}
                                />
                            </div>
                        )}

                        {/* Controls Row */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={togglePlay}
                                    aria-label={isPlaying ? 'Pause' : 'Play'}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/[0.06] text-white transition-colors hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
                                >
                                    {isPlaying ? (
                                        <Pause className="h-4 w-4" />
                                    ) : (
                                        <Play className="h-4 w-4 fill-current" />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setIsMuted((m) => !m)}
                                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${isMuted
                                        ? 'bg-white/[0.06] text-zinc-400 hover:text-white'
                                        : 'bg-[#b6f04a]/15 text-[#b6f04a]'
                                        }`}
                                >
                                    {isMuted ? (
                                        <VolumeX className="h-4 w-4" />
                                    ) : (
                                        <Volume2 className="h-4 w-4" />
                                    )}
                                </button>

                                <span className="ms-1 font-mono text-[11px] text-zinc-300 tabular-nums">
                                    {formatTime(currentTime)} / {formatTime(duration)}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                {showSpeedControl && (
                                    <button
                                        type="button"
                                        onClick={cycleSpeed}
                                        title={isRtl ? 'سرعة التشغيل' : 'Playback speed'}
                                        className="h-8 cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-2.5 font-mono text-[11px] font-semibold text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                                    >
                                        {playbackRate}x
                                    </button>
                                )}

                                {showLoopControl && (
                                    <button
                                        type="button"
                                        onClick={() => setIsLooping((l) => !l)}
                                        title={isRtl ? 'تكرار الفيديو' : 'Loop video'}
                                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${isLooping
                                            ? 'border-[#b6f04a]/50 bg-[#b6f04a]/15 text-[#b6f04a]'
                                            : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white'
                                            }`}
                                    >
                                        <Repeat className="h-3.5 w-3.5" />
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={toggleFullscreen}
                                    aria-label="Toggle fullscreen"
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:text-white"
                                >
                                    <Maximize2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Chapters List (always shows exact time, title, description from data) */}
                {showChapters && segments.length > 0 && (
                    <aside
                        className={`rounded-3xl border border-white/10 bg-[#101410]/90 p-5 ${hasSidebar ? 'lg:col-span-4' : ''
                            }`}
                    >
                        <p className="mb-4 font-mono text-xs font-semibold tracking-[0.16em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                            {isRtl ? 'فصول الفيديو' : 'Chapters'}
                        </p>

                        <div
                            className={
                                hasSidebar
                                    ? 'flex flex-col gap-2'
                                    : 'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3'
                            }
                        >
                            {segments.map((seg) => {
                                const isActive = seg.index === activeChapterIndex;
                                return (
                                    <button
                                        key={seg.id}
                                        type="button"
                                        onClick={() => seekTo(seg.startSeconds)}
                                        className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-start transition-all ${isActive
                                            ? 'border-[#b6f04a]/50 bg-[#b6f04a]/10'
                                            : 'border-white/5 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                                            }`}
                                    >
                                        <span
                                            className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${isActive
                                                ? 'bg-[#b6f04a] text-[#0a0c0a]'
                                                : 'bg-white/[0.06] text-zinc-300'
                                                }`}
                                        >
                                            {seg.timeLabel}
                                        </span>
                                        <div className="min-w-0">
                                            <p
                                                className={`truncate text-sm font-semibold ${isActive ? 'text-white' : 'text-zinc-200'
                                                    }`}
                                            >
                                                {seg.title}
                                            </p>
                                            {seg.description && (
                                                <p className="mt-0.5 line-clamp-2 text-xs text-zinc-400">
                                                    {seg.description}
                                                </p>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </aside>
                )}
            </div>
        </section>
    );
}

export default VideoWalkthroughBlock;
