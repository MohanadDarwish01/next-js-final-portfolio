'use client';

import SectionScrollReveal from '@/components/common/SectionScrollReveal';
import { cn } from '@/lib/utils';

const THEMES = {
  lime: {
    text: 'text-[var(--color-primary-text)]',
    iconBox:
      'border-[var(--color-primary)]/35 bg-[var(--color-primary)]/10 text-[var(--color-primary)] shadow-[0_0_16px_-4px_rgba(182,240,74,0.45)]',
    lineStart:
      'bg-gradient-to-r from-transparent to-[var(--color-primary)] rtl:bg-gradient-to-l',
    lineEnd:
      'bg-gradient-to-l from-transparent to-[var(--color-primary)] rtl:bg-gradient-to-r',
    dot: 'bg-[var(--color-primary)]',
    accent: 'text-[var(--color-primary-text)]',
  },
  mono: {
    text: 'text-zinc-200',
    iconBox: 'border-white/20 bg-white/[0.06] text-white',
    lineStart: 'bg-gradient-to-r from-transparent to-white/70 rtl:bg-gradient-to-l',
    lineEnd: 'bg-gradient-to-l from-transparent to-white/70 rtl:bg-gradient-to-r',
    dot: 'bg-white',
    accent: 'text-zinc-400',
  },
  emerald: {
    text: 'text-emerald-300',
    iconBox:
      'border-emerald-400/35 bg-emerald-400/10 text-emerald-300 shadow-[0_0_16px_-4px_rgba(52,211,153,0.4)]',
    lineStart:
      'bg-gradient-to-r from-transparent to-emerald-400 rtl:bg-gradient-to-l',
    lineEnd:
      'bg-gradient-to-l from-transparent to-emerald-400 rtl:bg-gradient-to-r',
    dot: 'bg-emerald-400',
    accent: 'text-emerald-400',
  },
  amber: {
    text: 'text-amber-300',
    iconBox:
      'border-amber-300/35 bg-amber-300/10 text-amber-300 shadow-[0_0_16px_-4px_rgba(252,211,77,0.4)]',
    lineStart:
      'bg-gradient-to-r from-transparent to-amber-300 rtl:bg-gradient-to-l',
    lineEnd:
      'bg-gradient-to-l from-transparent to-amber-300 rtl:bg-gradient-to-r',
    dot: 'bg-amber-300',
    accent: 'text-amber-300',
  },
};

export default function SectionHeader({
  eyebrow,
  heading,
  headingAccent,
  subtitle,
  icon: Icon = null,
  theme = 'lime',
  layout = 'split', // 'split' | 'center' | 'start'
  action = null,
  className = '',
}) {
  const styles = THEMES[theme] || THEMES.lime;

  const isCenter = layout === 'center';
  const isSplit = layout === 'split';

  return (
    <SectionScrollReveal
      as="header"
      animateChildren
      y={18}
      duration={0.58}
      stagger={0.085}
      start="top 86%"
      className={cn(
        'mb-12 flex flex-col gap-5 lg:mb-14',
        isSplit && 'justify-between lg:flex-row lg:items-end lg:gap-8',
        isCenter && 'mx-auto max-w-2xl items-center text-center',
        layout === 'start' && 'max-w-2xl items-start text-start',
        className
      )}
    >
      {/* Eyebrow + Heading */}
      <div
        className={cn(
          'space-y-4',
          isSplit && 'max-w-2xl text-start',
          isCenter && 'flex flex-col items-center'
        )}
      >
        {eyebrow && (
          <div className="inline-flex items-center gap-3">
            {/* Leading glowing accent line */}
            <span
              aria-hidden="true"
              className={cn('h-[2px] w-8 rounded-full', styles.lineStart)}
            />

            {/* Mini glass icon chip (or pulsing live dot) */}
            {Icon ? (
              <span
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border backdrop-blur-md',
                  styles.iconBox
                )}
              >
                <Icon className="animate-icon-wiggle h-3.5 w-3.5" />
              </span>
            ) : (
              <span className="relative flex h-2 w-2 shrink-0">
                <span
                  className={cn(
                    'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
                    styles.dot
                  )}
                />
                <span
                  className={cn(
                    'relative inline-flex h-2 w-2 rounded-full',
                    styles.dot
                  )}
                />
              </span>
            )}

            <span
              className={cn(
                'font-mono text-xs font-bold uppercase tracking-[0.22em] rtl:font-sans rtl:text-sm rtl:tracking-normal',
                styles.text
              )}
            >
              {eyebrow}
            </span>

            {/* Mirror trailing line when centered */}
            {isCenter && (
              <span
                aria-hidden="true"
                className={cn('h-[2px] w-8 rounded-full', styles.lineEnd)}
              />
            )}
          </div>
        )}

        <h2 className="text-3xl font-black leading-[1.12] tracking-tight text-[var(--color-text-primary)] rtl:leading-[1.28] rtl:tracking-normal sm:text-5xl">
          {heading}{' '}
          {headingAccent && (
            <span className={styles.accent}>{headingAccent}</span>
          )}
        </h2>
      </div>

      {/* Subtitle + Optional Action */}
      {(subtitle || action) && (
        <div
          className={cn(
            'flex flex-col gap-4',
            isSplit && 'max-w-md text-start lg:items-end',
            isCenter && 'items-center'
          )}
        >
          {subtitle && (
            <p className="text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
              {subtitle}
            </p>
          )}
          {action}
        </div>
      )}
    </SectionScrollReveal>
  );
}