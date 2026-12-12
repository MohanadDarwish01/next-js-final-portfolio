'use client';

import {
  Code2,
  Compass,
  Droplet,
  Layers,
  LayoutGrid,
  Palette,
  PenTool,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';

const ICON_CONFIG = {
  code: {
    Icon: Code2,
    BadgeIcon: Terminal,
    hoverMotion: 'group-hover:-rotate-6 group-hover:scale-110',
    backplateTilt: 'group-hover:-rotate-12 group-hover:-translate-x-1 group-hover:-translate-y-1 rtl:group-hover:rotate-12 rtl:group-hover:translate-x-1',
  },
  layers: {
    Icon: Layers,
    BadgeIcon: LayoutGrid,
    hoverMotion: 'group-hover:-translate-y-0.5 group-hover:scale-110',
    backplateTilt: 'group-hover:rotate-12 group-hover:translate-x-1 group-hover:-translate-y-1 rtl:group-hover:-rotate-12 rtl:group-hover:-translate-x-1',
  },
  palette: {
    Icon: Palette,
    BadgeIcon: Droplet,
    hoverMotion: 'group-hover:rotate-12 group-hover:scale-110',
    backplateTilt: 'group-hover:-rotate-12 group-hover:-translate-x-1 group-hover:translate-y-1 rtl:group-hover:rotate-12 rtl:group-hover:translate-x-1',
  },
  pen: {
    Icon: PenTool,
    BadgeIcon: Compass,
    hoverMotion:
      'group-hover:-rotate-12 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:rotate-12 rtl:group-hover:-translate-x-0.5',
    backplateTilt: 'group-hover:rotate-12 group-hover:translate-x-1 group-hover:translate-y-1 rtl:group-hover:-rotate-12 rtl:group-hover:-translate-x-1',
  },
  sparkles: {
    Icon: Sparkles,
    BadgeIcon: Zap,
    hoverMotion: 'group-hover:rotate-12 group-hover:scale-115',
    backplateTilt: 'group-hover:-rotate-12 group-hover:-translate-y-1.5 rtl:group-hover:rotate-12',
  },
};

export default function AnimatedServiceIcon({ type, featured = false }) {
  const { Icon, BadgeIcon, hoverMotion, backplateTilt } =
    ICON_CONFIG[type] || ICON_CONFIG.sparkles;

  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      {/* 1. Soft radial glow aura on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 rounded-2xl bg-[var(--color-primary)]/25 opacity-0 blur-lg transition-all duration-500 group-hover:scale-125 group-hover:opacity-100"
      />

      {/* 2. Stacked 3D ghost backplate that fans out on hover */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-2xl border transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${backplateTilt} ${
          featured
            ? 'border-[var(--color-primary)]/35 bg-[var(--color-primary)]/10 group-hover:border-[var(--color-primary)]/60 group-hover:bg-[var(--color-primary)]/25'
            : 'border-[var(--color-border)] bg-[var(--nav-control-bg)] opacity-70 group-hover:border-[var(--color-primary)]/45 group-hover:bg-[var(--color-primary)]/20 group-hover:opacity-100'
        }`}
      />

      {/* 3. Main squircle badge with specular top edge & diagonal shimmer */}
      <div
        className={`relative z-10 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-0.5 group-hover:scale-[1.03] group-hover:rounded-[1.2rem] ${
          featured
            ? 'border-[var(--color-primary)]/55 bg-[var(--color-primary)]/15 text-[var(--color-primary-text)] group-hover:border-[var(--color-primary)] group-hover:bg-[var(--color-primary)] group-hover:text-[#0a0c0a] group-hover:shadow-[0_12px_28px_-6px_rgba(182,240,74,0.65)]'
            : 'border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-primary)] group-hover:border-[var(--color-primary)] group-hover:bg-[var(--color-primary)] group-hover:text-[#0a0c0a] group-hover:shadow-[0_12px_28px_-6px_rgba(182,240,74,0.5)]'
        }`}
      >
        {/* Diagonal glass light sweep */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -start-full w-3/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[320%] rtl:skew-x-12 rtl:group-hover:-translate-x-[320%]"
        />

        <Icon
          strokeWidth={1.9}
          className={`relative z-10 h-6 w-6 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${hoverMotion}`}
        />
      </div>

      {/* 4. Discipline-specific docked satellite micro-badge (visible on mobile & springs on hover) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 -end-1.5 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-primary-text)] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:rotate-12 group-hover:border-[var(--color-primary)] group-hover:bg-[#0a0c0a] group-hover:text-[#b6f04a] rtl:group-hover:-rotate-12"
      >
        <BadgeIcon className="h-3 w-3" strokeWidth={2.2} />
      </span>

      {/* 5. Crisp hover accent dot */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -start-1 -top-1 z-20 h-2 w-2 scale-0 rounded-full bg-[var(--color-primary)] shadow-[0_0_8px_rgba(182,240,74,0.9)] opacity-0 transition-all delay-75 duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-100 group-hover:opacity-100"
      />
    </div>
  );
}