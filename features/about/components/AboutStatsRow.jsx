'use client';

import { useEffect, useRef } from 'react';
import {
    animate,
    motion,
    useInView,
    useMotionValue,
    useTransform,
} from 'framer-motion';

function AnimatedCounter({ value }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: false, amount: 0.5 });

    // Parse prefix/number/suffix from strings like "30+", "15K+", "99%", "04+"
    const match = String(value).match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    const prefix = match ? match[1] : '';
    const target = match ? parseFloat(match[2]) : 0;
    const suffix = match ? match[3] : '';
    const keepLeadingZero = match ? /^0\d/.test(match[2]) : false;

    const count = useMotionValue(0);
    const display = useTransform(count, (latest) => {
        const rounded = Math.round(latest);
        const formatted =
            keepLeadingZero && rounded < 10 ? `0${rounded}` : `${rounded}`;
        return `${prefix}${formatted}${suffix}`;
    });

    useEffect(() => {
        if (!match) return;

        if (!isInView) {
            count.set(0);
            return;
        }

        const controls = animate(count, target, {
            duration: 1.4,
            ease: [0.16, 1, 0.3, 1],
        });
        return () => controls.stop();
    }, [isInView, count, target, match]);

    if (!match) return <span>{value}</span>;

    return (
        <motion.span ref={ref} className="tabular-nums">
            {display}
        </motion.span>
    );
}

function MiniStatVisual({ type }) {
    if (type === 'sparkline') {
        return (
            <svg viewBox="0 0 96 40" className="h-10 w-24 overflow-visible" fill="none">
                <defs>
                    <linearGradient id="aboutSparkFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a9f542" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#a9f542" stopOpacity="0" />
                    </linearGradient>
                </defs>

                <motion.path
                    d="M2 32 L18 24 L36 27 L54 15 L72 18 L90 6 L90 38 L2 38 Z"
                    fill="url(#aboutSparkFill)"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: false, amount: 0.4 }}
                    transition={{ duration: 0.8, delay: 0.55 }}
                />

                <motion.path
                    d="M2 32 L18 24 L36 27 L54 15 L72 18 L90 6"
                    stroke="#a9f542"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    whileInView={{ pathLength: 1, opacity: 1 }}
                    viewport={{ once: false, amount: 0.4 }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                />

                <motion.circle
                    cx="90"
                    cy="6"
                    r="3.2"
                    fill="#b8ff57"
                    initial={{ scale: 0, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: false, amount: 0.4 }}
                    transition={{ duration: 0.35, delay: 1.05, type: 'spring' }}
                    style={{ filter: 'drop-shadow(0 0 6px #a9f542)' }}
                />
            </svg>
        );
    }

    if (type === 'meter') {
        const total = 14;
        const active = 10;

        return (
            <div className="flex items-center gap-1">
                {Array.from({ length: total }).map((_, i) => {
                    const isFilled = i < active;
                    return (
                        <motion.span
                            key={i}
                            initial={{ scaleY: 0.25, opacity: 0.2 }}
                            whileInView={{
                                scaleY: 1,
                                opacity: isFilled ? 0.45 + (i / active) * 0.55 : 0.25,
                            }}
                            viewport={{ once: false, amount: 0.4 }}
                            transition={{
                                duration: 0.35,
                                delay: i * 0.055,
                                ease: 'easeOut',
                            }}
                            className={`h-3 w-1.5 origin-bottom rounded-[1px] ${isFilled
                                    ? 'bg-[#a9f542] shadow-[0_0_8px_rgba(169,245,66,0.4)]'
                                    : 'bg-zinc-800'
                                }`}
                        />
                    );
                })}
            </div>
        );
    }

    if (type === 'ring') {
        return (
            <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44">
                <circle
                    cx="22"
                    cy="22"
                    r="17"
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="2.5"
                />
                <motion.circle
                    cx="22"
                    cy="22"
                    r="17"
                    fill="none"
                    stroke="#a9f542"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 0.92 }}
                    viewport={{ once: false, amount: 0.4 }}
                    transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
                    style={{ filter: 'drop-shadow(0 0 5px rgba(169,245,66,0.55))' }}
                />
            </svg>
        );
    }

    return null;
}

export function AboutStatsRow({ stats }) {
    if (!stats?.length) return null;

    return (
        <section className="grid grid-cols-1 divide-y divide-white/10 border-b border-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:rtl:divide-x-reverse">
            {stats.map((stat, idx) => (
                <motion.div
                    key={stat.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.35 }}
                    transition={{ duration: 0.45, delay: idx * 0.08, ease: 'easeOut' }}
                    className="group relative flex items-end justify-between gap-4 overflow-hidden px-6 py-8 transition-colors duration-300 hover:bg-white/[0.02] sm:px-8"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#a9f542]/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />

                    <div>
                        <div className="text-4xl font-bold tracking-tight text-white transition-colors duration-300 group-hover:text-[#b8ff57]">
                            <AnimatedCounter value={stat.value} />
                        </div>
                        <div className="mt-1.5 text-xs text-zinc-400">{stat.label}</div>
                    </div>

                    {stat.visual ? (
                        <MiniStatVisual type={stat.visual} />
                    ) : (
                        <span className="font-mono text-[11px] text-zinc-500">
                            {stat.meta}
                        </span>
                    )}
                </motion.div>
            ))}
        </section>
    );
}
