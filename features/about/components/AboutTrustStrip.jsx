'use client';

import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { getClientIcon } from '../lib/client-icons';

function ClientBadge({ client }) {
    const Icon = getClientIcon(client.icon);

    return (
        <motion.div
            whileHover={{ y: -2, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="group relative flex shrink-0 items-center gap-3 rounded-full border border-white/10 bg-white/[0.02] pe-4 p-2 backdrop-blur-sm transition-colors duration-300 hover:border-[#a9f542]/45 hover:bg-[#a9f542]/[0.06] hover:shadow-[0_0_24px_-6px_rgba(169,245,66,0.45)]"
        >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors duration-300 group-hover:border-[#a9f542]/40 group-hover:bg-[#a9f542]/15 group-hover:text-[#b8ff57]">
                <Icon className="h-3.5 w-3.5" />
            </span>

            <span className="whitespace-nowrap text-sm font-medium tracking-tight text-zinc-200 transition-colors duration-300 group-hover:text-white">
                {client.name}
            </span>
        </motion.div>
    );
}

export function AboutTrustStrip({ trustStrip, isRtl = false }) {
    if (!trustStrip?.clients?.length) return null;

    const marqueeItems = [...trustStrip.clients, ...trustStrip.clients];

    return (
        <motion.section
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative overflow-hidden border-b border-white/10 bg-[#0d100c]/70"
        >
            <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                whileInView={{ scaleX: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-x-0 top-0 h-px origin-center bg-gradient-to-r from-transparent via-[#a9f542]/45 to-transparent"
            />

            <div className="flex flex-col lg:flex-row lg:items-center">
                {/* Left: Trust Label */}
                <div className="flex shrink-0 items-center gap-3 border-b border-white/10 px-6 py-5 sm:px-10 lg:border-b-0 lg:border-e">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#a9f542]/30 bg-[#a9f542]/10 text-[#a9f542]">
                        <ShieldCheck className="h-4 w-4" />
                    </span>
                    <span className="max-w-[175px] font-mono text-[10px] font-medium uppercase leading-snug tracking-widest text-zinc-400 rtl:font-sans rtl:text-xs rtl:tracking-normal">
                        {trustStrip.label}
                    </span>
                </div>

                {/* Center: Infinite Marquee */}
                <div
                    dir="ltr"
                    className="relative flex-1 overflow-hidden py-5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
                >
                    <motion.div
                        className="flex w-max items-center gap-4"
                        animate={{ x: isRtl ? ['-50%', '0%'] : ['0%', '-50%'] }}
                        transition={{
                            repeat: Infinity,
                            repeatType: 'loop',
                            duration: 24,
                            ease: 'linear',
                        }}
                        whileHover={{ transition: { duration: 60 } }}
                    >
                        {marqueeItems.map((client, idx) => (
                            <ClientBadge key={`${client.name}-${idx}`} client={client} />
                        ))}
                    </motion.div>
                </div>

                {/* Right: Live Production Status Pill */}
                {trustStrip.note && (
                    <div className="flex shrink-0 items-center gap-2.5 border-t border-white/10 px-6 py-4 sm:px-10 lg:border-t-0 lg:border-s">
                        <span className="relative flex h-2 w-2 shrink-0">
                            <motion.span
                                animate={{ scale: [1, 2.1, 1], opacity: [0.8, 0, 0.8] }}
                                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                className="absolute inline-flex h-full w-full rounded-full bg-[#a9f542]"
                            />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#a9f542]" />
                        </span>
                        <span className="whitespace-nowrap font-mono text-[11px] text-zinc-400 rtl:font-sans">
                            {trustStrip.note}
                        </span>
                    </div>
                )}
            </div>
        </motion.section>
    );
}
