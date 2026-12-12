'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Clock, ExternalLink, Sparkles, X } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1];

export default function NewsReaderModal({
  item,
  onClose,
  keyTakeawaysLabel,
  externalLinkLabel,
}) {
  useEffect(() => {
    if (!item) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-reader-title"
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.32, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-white/15 bg-[#0e120e] p-6 text-start shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] sm:p-9"
          >
            {/* Top specular lime hairline */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[var(--color-primary)]/70 to-transparent"
            />

            {/* Header Controls */}
            <div className="mb-6 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nav-active-border)] bg-[var(--nav-active-bg)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  <Sparkles className="h-3 w-3" />
                  {item.categoryLabel}
                </span>
                <span
                  dir="ltr"
                  className="font-mono text-xs text-white/45"
                >
                  {item.visualCode}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/80 transition-colors hover:border-[var(--color-primary)]/50 hover:text-[var(--color-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Title & Meta */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--color-text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  {item.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  {item.readTime}
                </span>
              </div>

              <h3
                id="news-reader-title"
                className="text-2xl font-black leading-tight text-white rtl:leading-[1.35] sm:text-3xl"
              >
                {item.title}
              </h3>

              <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                {item.excerpt}
              </p>
            </div>

            {/* Key Highlights Box */}
            {item.highlights?.length > 0 && (
              <div className="my-6 rounded-2xl border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/[0.05] p-5">
                <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)] rtl:font-sans rtl:text-xs rtl:tracking-normal">
                  {keyTakeawaysLabel}
                </p>
                <ul className="space-y-2.5">
                  {item.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-zinc-200"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Full Body Paragraphs */}
            <div className="space-y-4 text-sm leading-7 text-[var(--color-text-muted)] sm:text-[0.95rem]">
              {item.body?.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Footer Tags + Optional Link */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div className="flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {item.externalHref && (
                <a
                  href={item.externalHref}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-xs font-bold text-[#0a0c0a] shadow-[0_8px_22px_-8px_rgba(182,240,74,0.65)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
                >
                  <span>{externalLinkLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5 rtl:-scale-x-100" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}