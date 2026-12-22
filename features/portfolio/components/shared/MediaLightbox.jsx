'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MediaLightbox(props) {
  if (!props.isOpen || !props.items?.length) return null;
  return (
    <MediaLightboxDialog
      key={`${props.initialIndex}-${props.items.length}`}
      {...props}
    />
  );
}

function MediaLightboxDialog({
  items = [],
  initialIndex = 0,
  onClose,
  isRtl = false,
  labels = {
    close: 'Close',
    prev: 'Previous image',
    next: 'Next image',
  },
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const closeButtonRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const touchStartX = useRef(null);

  useEffect(() => {
    lastFocusedRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = '';
      if (lastFocusedRef.current && typeof lastFocusedRef.current.focus === 'function') {
        lastFocusedRef.current.focus();
      }
    };
  }, []);

  const goPrev = useCallback(() => {
    if (!items.length) return;
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  const goNext = useCallback(() => {
    if (!items.length) return;
    setCurrentIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        if (isRtl) goNext();
        else goPrev();
      } else if (e.key === 'ArrowRight') {
        if (isRtl) goPrev();
        else goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRtl, goPrev, goNext, onClose]);

  const activeItem = items[currentIndex] || items[0];
  const counterText = `${String(currentIndex + 1).padStart(2, '0')} / ${String(
    items.length
  ).padStart(2, '0')}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeItem?.caption || activeItem?.alt || 'Media viewer'}
      className="fixed inset-0 z-[1100] flex flex-col bg-[#060806]/95 backdrop-blur-xl"
      onTouchStart={(e) => {
        touchStartX.current = e.touches?.[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) < 40) return;
        if (delta > 0) {
          if (isRtl) goNext();
          else goPrev();
        } else {
          if (isRtl) goPrev();
          else goNext();
        }
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span
            dir="ltr"
            className="rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/10 px-3 py-1 font-mono text-xs font-bold text-[#b6f04a]"
          >
            {counterText}
          </span>
          {activeItem?.caption && (
            <p className="hidden truncate text-sm text-zinc-300 sm:block">
              {activeItem.caption}
            </p>
          )}
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={labels.close}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#b6f04a]/60 hover:text-[#b6f04a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Stage */}
      <div className="relative flex flex-1 items-center justify-center px-4 py-6 sm:px-14">
        {items.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label={labels.prev}
            className="absolute start-3 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#0a0c0a]/80 text-white backdrop-blur-md transition-colors hover:border-[#b6f04a] hover:text-[#b6f04a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a] sm:start-6"
          >
            <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
        )}

        <div className="relative h-full max-h-[70vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e0b]">
          <Image
            src={activeItem.src}
            alt={activeItem.alt || activeItem.caption || 'Lightbox media'}
            fill
            sizes="95vw"
            className="object-contain"
            priority
          />
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label={labels.next}
            className="absolute end-3 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#0a0c0a]/80 text-white backdrop-blur-md transition-colors hover:border-[#b6f04a] hover:text-[#b6f04a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a] sm:end-6"
          >
            <ChevronRight className="h-5 w-5 rtl:rotate-180" />
          </button>
        )}
      </div>

      {/* Caption (mobile) + Thumbnail Strip */}
      <div className="border-t border-white/10 bg-[#0a0c0a]/90 px-4 py-3 sm:px-6">
        {activeItem?.caption && (
          <p className="mb-2.5 text-center text-xs text-zinc-300 sm:hidden">
            {activeItem.caption}
          </p>
        )}

        {items.length > 1 && (
          <div className="mx-auto flex max-w-3xl items-center justify-center gap-2 overflow-x-auto py-1">
            {items.map((item, idx) => {
              const isSelected = idx === currentIndex;
              return (
                <button
                  key={item.id || idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`${idx + 1}: ${item.alt || item.caption || ''}`}
                  className={cn(
                    'relative h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]',
                    isSelected
                      ? 'border-[#b6f04a] ring-1 ring-[#b6f04a] opacity-100'
                      : 'border-white/15 opacity-55 hover:opacity-90'
                  )}
                >
                  <Image
                    src={item.src}
                    alt={item.alt || ''}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
