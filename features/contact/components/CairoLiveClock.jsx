'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GlowDivider from '@/components/ui/GlowDivider';

function getCairoSnapshot() {
    const now = new Date();

    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Africa/Cairo',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZoneName: 'shortOffset',
    }).formatToParts(now);

    const get = (type) => parts.find((p) => p.type === type)?.value || '';
    const hour24 = Number(get('hour')) % 24;
    const minute = Number(get('minute'));
    const second = Number(get('second'));
    const offset = get('timeZoneName').replace('UTC', 'GMT') || 'GMT+2';

    const hour12 = hour24 % 12 || 12;
    const period = hour24 >= 12 ? 'PM' : 'AM';
    const pad = (n) => String(n).padStart(2, '0');

    const dateStr = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Africa/Cairo',
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    }).format(now);

    // Working window: 09:00 → 22:00 Cairo time
    const workStart = 9;
    const workEnd = 22;
    const currentDecimal = hour24 + minute / 60 + second / 3600;
    const isOnline = currentDecimal >= workStart && currentDecimal < workEnd;

    // Progress through the 24h day (0 → 1) for the outer lime arc
    const dayProgress = Math.min(Math.max(currentDecimal / 24, 0), 1);

    // Analog clock hand angles (degrees)
    const hourAngle = ((hour24 % 12) + minute / 60 + second / 3600) * 30;
    const minuteAngle = (minute + second / 60) * 6;
    const secondAngle = second * 6;

    // Quick EST / CET current times for remote clients
    const formatShort = (tz) =>
        new Intl.DateTimeFormat('en-US', {
            timeZone: tz,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(now);

    return {
        hours: pad(hour12),
        minutes: pad(minute),
        seconds: pad(second),
        period,
        dateStr,
        offset,
        isOnline,
        dayProgress,
        hourAngle,
        minuteAngle,
        secondAngle,
        estTime: formatShort('America/New_York'),
        cetTime: formatShort('Europe/Berlin'),
    };
}

export function CairoLiveClock({ clock }) {
    const [snap, setSnap] = useState(null);

    useEffect(() => {
        setSnap(getCairoSnapshot());

        // Tick smoothly every second
        const id = window.setInterval(() => {
            setSnap(getCairoSnapshot());
        }, 1000);

        return () => window.clearInterval(id);
    }, []);

    const isOnline = snap?.isOnline ?? true;
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const arcOffset = circumference * (1 - (snap?.dayProgress ?? 0.5));

    return (
        <div className="flex flex-col items-start justify-between gap-8 px-6 py-10 sm:flex-row sm:items-center sm:px-12">
            {/* Left: Live Digital Time + Status */}
            <div className="flex-1 space-y-4">
                <div>
                    <div className="flex flex-wrap items-baseline gap-2.5">
                        <div className="flex items-baseline font-mono text-4xl font-bold tracking-wider text-white tabular-nums drop-shadow-[0_0_20px_rgba(169,245,66,0.28)] sm:text-5xl">
                            <span>{snap ? snap.hours : '--'}</span>
                            <span
                                className={`mx-0.5 text-[#a9f542] transition-opacity duration-300 ${snap && Number(snap.seconds) % 2 === 0
                                    ? 'opacity-100'
                                    : 'opacity-40'
                                    }`}
                            >
                                :
                            </span>
                            <span>{snap ? snap.minutes : '--'}</span>
                            <span className="ms-1.5 text-xl font-medium text-[#b8ff57] sm:text-2xl">
                                {snap ? snap.seconds : '--'}
                            </span>
                        </div>

                        <span className="font-mono text-sm font-semibold tracking-widest text-zinc-400">
                            {snap ? snap.period : '--'}
                        </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-widest text-zinc-400">
                        <span>
                            CAIRO, EGYPT // {snap ? snap.offset : 'GMT+2'}
                        </span>
                        {snap && (
                            <span className="text-zinc-600">•</span>
                        )}
                        {snap && (
                            <span className="text-zinc-300 uppercase">{snap.dateStr}</span>
                        )}
                    </div>
                </div>

                {/* <div className="h-px w-full max-w-md bg-white/10" /> */}
                <GlowDivider intensity="sm" animated={false} className="my-6 px-20 w-80 " />

                <div className="space-y-2">
                    <div
                        className={`inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider rtl:font-sans rtl:tracking-normal ${isOnline ? 'text-[#a9f542]' : 'text-zinc-400'
                            }`}
                    >
                        <span className="relative flex h-2 w-2">
                            {isOnline && (
                                <motion.span
                                    animate={{ scale: [1, 2.2, 1], opacity: [0.85, 0, 0.85] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                    className="absolute inline-flex h-full w-full rounded-full bg-[#a9f542]"
                                />
                            )}
                            <span
                                className={`relative inline-flex h-2 w-2 rounded-full ${isOnline ? 'bg-[#a9f542]' : 'bg-zinc-500'
                                    }`}
                            />
                        </span>
                        {isOnline ? clock.onlineStatus : clock.offlineStatus}
                    </div>

                    <p className="max-w-md text-xs leading-relaxed text-zinc-400">
                        {clock.note}
                    </p>

                    {/* Live global timezone overlap pills */}
                    {snap && (
                        <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10px] text-zinc-400">
                            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 tabular-nums">
                                EST <span className="text-zinc-200">{snap.estTime}</span>
                            </span>
                            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 tabular-nums">
                                CET <span className="text-zinc-200">{snap.cetTime}</span>
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Live Analog Clock Dial + Glowing Day Progress Arc */}
            <div className="relative h-36 w-36 shrink-0 sm:h-40 sm:w-40">
                <svg viewBox="0 0 140 140" className="h-full w-full">
                    {/* Outer 60 tick marks */}
                    {Array.from({ length: 60 }).map((_, i) => {
                        const angle = i * 6;
                        const isMajor = i % 5 === 0;
                        return (
                            <line
                                key={i}
                                x1="70"
                                y1={isMajor ? 5 : 8}
                                x2="70"
                                y2={isMajor ? 13 : 11}
                                stroke={
                                    isMajor ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.16)'
                                }
                                strokeWidth={isMajor ? '1.5' : '1'}
                                transform={`rotate(${angle} 70 70)`}
                            />
                        );
                    })}

                    {/* Inner circle track */}
                    <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="2.5"
                    />

                    {/* Glowing lime live day-progress arc */}
                    <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="#a9f542"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={arcOffset}
                        transform="rotate(-90 70 70)"
                        className="transition-[stroke-dashoffset] duration-700 ease-linear"
                        style={{ filter: 'drop-shadow(0 0 6px rgba(169,245,66,0.7))' }}
                    />

                    {/* Hour hand */}
                    <line
                        x1="70"
                        y1="70"
                        x2="70"
                        y2="44"
                        stroke="#ffffff"
                        strokeWidth="3"
                        strokeLinecap="round"
                        transform={`rotate(${snap?.hourAngle ?? 0} 70 70)`}
                    />

                    {/* Minute hand */}
                    <line
                        x1="70"
                        y1="70"
                        x2="70"
                        y2="30"
                        stroke="#d4d4d8"
                        strokeWidth="2"
                        strokeLinecap="round"
                        transform={`rotate(${snap?.minuteAngle ?? 0} 70 70)`}
                    />

                    {/* Live sweeping lime second hand */}
                    <line
                        x1="70"
                        y1="78"
                        x2="70"
                        y2="24"
                        stroke="#a9f542"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        transform={`rotate(${snap?.secondAngle ?? 0} 70 70)`}
                        style={{ filter: 'drop-shadow(0 0 4px #a9f542)' }}
                    />

                    {/* Center pin */}
                    <circle cx="70" cy="70" r="3.5" fill="#a9f542" />
                    <circle cx="70" cy="70" r="1.5" fill="#0b0d0a" />
                </svg>
            </div>
        </div>
    );
}
