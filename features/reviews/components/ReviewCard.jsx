'use client';

import Image from 'next/image';
import { BadgeCheck, Star } from 'lucide-react';

function getInitials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
}

function QuoteIcon({ className = '' }) {
    return (
        <svg
            viewBox="0 0 36 28"
            fill="none"
            aria-hidden="true"
            className={className}
        >
            <path
                d="M8.4 26.5C4.5 26.5 1.5 23.4 1.5 18.8C1.5 12.1 5.8 5.2 12.2 1.5L14.5 5C10.5 7.7 8.4 11.4 8.2 14.5C11.8 14.7 14.5 17.2 14.5 20.6C14.5 24 11.9 26.5 8.4 26.5ZM27.4 26.5C23.5 26.5 20.5 23.4 20.5 18.8C20.5 12.1 24.8 5.2 31.2 1.5L33.5 5C29.5 7.7 27.4 11.4 27.2 14.5C30.8 14.7 33.5 17.2 33.5 20.6C33.5 24 30.9 26.5 27.4 26.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function ReviewCard({ item, isRtl = false }) {
    const rating = Math.max(1, Math.min(5, Number(item.rating) || 5));

    return (
        <article className="group relative flex w-[320px] shrink-0 flex-col justify-between overflow-hidden rounded-[24px] border border-white/10 bg-[#111510]/90 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#a9f542]/45 hover:bg-[#141a13] sm:w-[380px]">
            {/* Subtle top-edge lime beam on hover */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#a9f542]/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />

            <div>
                {/* Top Row: Avatar + Identity + Quote Mark */}
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/15 bg-white/[0.06] ring-2 ring-transparent transition-all duration-300 group-hover:ring-[#a9f542]/35">
                            {item.avatar ? (
                                <Image
                                    src={item.avatar}
                                    alt={item.name}
                                    fill
                                    sizes="48px"
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs font-bold text-[#a9f542]">
                                    {getInitials(item.name)}
                                </div>
                            )}
                        </div>

                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                                <h3 className="truncate text-[15px] font-semibold text-white">
                                    {item.name}
                                </h3>
                                <BadgeCheck
                                    className="h-4 w-4 shrink-0 text-[#a9f542]"
                                    title={isRtl ? 'عميل موثق' : 'Verified Client'}
                                />
                            </div>
                            <p className="truncate text-xs text-zinc-400">{item.role}</p>
                        </div>
                    </div>

                    <QuoteIcon className="h-7 w-9 shrink-0 text-[#a9f542]/35 transition-colors duration-300 group-hover:text-[#a9f542]/80" />
                </div>

                {/* Rating Stars */}
                <div
                    className="mt-5 flex items-center gap-1"
                    aria-label={`${rating} out of 5 stars`}
                >
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                            key={i}
                            className={`h-4 w-4 transition-transform duration-300 group-hover:scale-105 ${i < rating
                                ? 'fill-[#a9f542] text-[#a9f542] drop-shadow-[0_0_6px_rgba(169,245,66,0.35)]'
                                : 'fill-white/10 text-white/10'
                                }`}
                        />
                    ))}
                    <span className="ms-1.5 font-mono text-[11px] font-medium text-zinc-500">
                        {rating}.0
                    </span>
                </div>

                {/* Quote Text */}
                <p className="mt-4 text-[14px] leading-relaxed text-zinc-300 transition-colors duration-300 group-hover:text-zinc-200">
                    &ldquo;{item.quote}&rdquo;
                </p>
            </div>

            {/* Bottom Tag Pill */}
            {item.tag && (
                <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#182016] px-3 py-1 text-[11px] font-medium text-[#a9f542] transition-colors group-hover:border-[#a9f542]/35">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#a9f542] shadow-[0_0_8px_#a9f542]" />
                        {item.tag}
                    </span>

                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-600 rtl:font-sans rtl:tracking-normal">
                        {isRtl ? 'عميل موثق' : 'Verified'}
                    </span>
                </div>
            )}
        </article>
    );
}

export default ReviewCard;
