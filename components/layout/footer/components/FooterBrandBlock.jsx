'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

export default function FooterBrandBlock({ content }) {
  return (
    <div className="flex flex-col items-start space-y-5 text-start">
      <Link
        href="/"
        aria-label={content.brandName}
        className="group inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]"
      >
        {content.logoSrc ? (
          <Image
            src={content.logoSrc}
            alt={content.brandName}
            width={160}
            height={72}
            className="h-16 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="text-lg font-extrabold tracking-tight text-white transition-colors duration-200 group-hover:text-[#b6f04a]">
            {content.brandName}
          </span>
        )}
      </Link>

      {/* Bio */}
      <p className="max-w-xs text-sm leading-relaxed text-zinc-400">
        {content.description}
      </p>

      {/* Neon Lime Hire Me Pill */}
      <Link
        href={content.ctaHref}
        className="group inline-flex items-center gap-2 rounded-full bg-[#9ce62a] px-6 py-3 text-sm font-bold text-[#0a0c0a] shadow-[0_0_28px_-6px_rgba(182,240,74,0.75)] transition-all duration-200 hover:scale-[1.03] hover:bg-[#b6f04a] active:scale-[0.98]"
      >
        <span>{content.ctaLabel}</span>
        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />

      </Link>
    </div>
  );
}