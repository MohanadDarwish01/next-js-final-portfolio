'use client';

import { ArrowUpRight } from 'lucide-react';
import AnimatedServiceIcon from './AnimatedServiceIcon';

export default function ServiceCard({ service, ctaLabel, className = '' }) {
    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };

    return (
        /* Outer GSAP reveal target (kept separate from hover/active transforms) */
        <div className={`service-card-item h-full ${className}`}>
            <a
                href={service.href}
                onMouseMove={handleMouseMove}
                aria-label={ctaLabel ? `${service.title} — ${ctaLabel}` : service.title}
                className="group relative block h-full cursor-pointer rounded-[1.75rem] bg-[var(--color-border)] p-px transition-all duration-300 ease-out hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-page)] active:translate-y-0 active:scale-[0.985]"
            >
                {/* 1. Cursor-tracked 1px lime border spotlight */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[1.75rem] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                    style={{
                        background:
                            'radial-gradient(300px circle at var(--mx, 50%) var(--my, 0%), rgba(182, 240, 74, 0.95), transparent 70%)',
                    }}
                />

                {/* Inner concentric card surface */}
                <article className="relative z-10 flex h-full flex-col justify-between overflow-hidden rounded-[calc(1.75rem-1px)] bg-[var(--color-bg-card)] p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:p-8">
                    {/* 2. Top hairline sheen on featured bento cards */}
                    {service.featured && (
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[var(--color-primary)]/80 to-transparent"
                        />
                    )}

                    {/* 3. Subtle Hero-matched dot grid revealed around the pointer */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                        style={{
                            backgroundImage:
                                'radial-gradient(rgba(182, 240, 74, 0.5) 1px, transparent 1px)',
                            backgroundSize: '18px 18px',
                            maskImage:
                                'radial-gradient(240px circle at var(--mx, 50%) var(--my, 0%), black, transparent 75%)',
                            WebkitMaskImage:
                                'radial-gradient(240px circle at var(--mx, 50%) var(--my, 0%), black, transparent 75%)',
                        }}
                    />

                    {/* 4. Soft ambient radial surface glow */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                        style={{
                            background:
                                'radial-gradient(400px circle at var(--mx, 50%) var(--my, 0%), rgba(182, 240, 74, 0.12), transparent 65%)',
                        }}
                    />


                    {/* Top Section: Icon + Status Pill + Whole-Card Arrow Affordance */}
                    <div className="relative z-10 space-y-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <AnimatedServiceIcon
                                    type={service.icon}
                                    featured={service.featured}
                                />


                            </div>

                            {/* Dual-sliding circular arrow signals the entire card is interactive */}
                            <div className="flex items-center gap-2.5">
                               

                                <span
                                    aria-hidden="true"
                                    className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--nav-control-bg)] text-[var(--color-text-primary)] transition-all duration-300 group-hover:scale-105 group-hover:border-[var(--color-primary)] group-hover:bg-[var(--color-primary)] group-hover:text-[#0a0c0a] group-hover:shadow-[0_6px_20px_-4px_rgba(182,240,74,0.65)]"
                                >
                                    <span className="relative flex h-4 w-4 items-center justify-center rtl:-scale-x-100">
                                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:-translate-y-full group-hover:translate-x-full" />
                                        <ArrowUpRight className="absolute h-4 w-4 -translate-x-full translate-y-full transition-transform duration-300 ease-out group-hover:translate-x-0 group-hover:translate-y-0" />
                                    </span>
                                </span>
                            </div>
                        </div>

                        {/* Title & Description */}
                        <div className="space-y-2.5 text-start">

                            <div className="flex w-full items-center justify-between gap-3">
                                <h3
                                    className={`font-bold tracking-tight text-[var(--color-text-primary)] transition-colors duration-300 group-hover:text-[var(--color-primary-text)] rtl:tracking-normal ${service.featured ? 'text-2xl sm:text-[1.65rem]' : 'text-xl sm:text-2xl'
                                        }`}
                                >
                                    {service.title}
                                </h3>

                                {service.badge && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nav-active-border)] bg-[var(--nav-active-bg)] px-3 py-1 text-[11px] font-semibold text-[var(--nav-active-text)] backdrop-blur-sm">
                                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--color-primary)]" />
                                        {service.badge}
                                    </span>
                                )}

                            </div>
                            <p className="max-w-[44ch] text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-[0.95rem]">
                                {service.description}
                            </p>
                        </div>
                    </div>

                    {/* Bottom Deliverables Strip (clean footer without a bulky button) */}
                  <div className="relative z-10 mt-8 border-t border-[var(--color-border)] pt-5 transition-colors duration-300 group-hover:border-[var(--color-primary)]/25">
  {Array.isArray(service?.deliverables) && service.deliverables.length > 0 && (
    <ul className="flex flex-wrap gap-2">
      {service.deliverables.map((tag, idx) => (
        <li
          key={`${tag}-${idx}`}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--nav-control-bg)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-muted)] transition-all duration-300 group-hover:border-[var(--color-primary)]/35 group-hover:bg-[var(--color-primary)]/[0.06] group-hover:text-[var(--color-text-primary)]"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-text-muted)]/40 transition-all duration-300 group-hover:scale-125 group-hover:bg-[var(--color-primary)]" />
          <span>{tag}</span>
        </li>
      ))}
    </ul>
  )}
</div>

                    {/* 6. Sweeping bottom lime accent bar (RTL-aware) */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-primary)]/70 to-transparent transition-transform duration-500 ease-out group-hover:scale-x-100 rtl:origin-right rtl:bg-gradient-to-l"
                    />
                </article>
            </a>
        </div>
    );
}