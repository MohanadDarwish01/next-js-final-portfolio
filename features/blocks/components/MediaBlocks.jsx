'use client';

import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  FileText,
  MoveHorizontal,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

function LightboxModal({ image, onClose }) {
  if (!image) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.alt || 'Image preview'}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute end-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
      >
        <X className="h-5 w-5" />
      </button>
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#0a0c0a]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.url}
          alt={image.alt || 'Preview'}
          className="max-h-[78vh] w-auto object-contain"
        />
        {image.caption && (
          <p className="border-t border-white/10 px-5 py-3 text-sm text-zinc-300">
            {image.caption}
          </p>
        )}
      </div>
    </div>
  );
}

export function SingleImageBlock({ content }) {
  const [lightbox, setLightbox] = useState(null);
  return (
    <>
      <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#101410]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={content?.url || '/images/portfolio/ui-design-system.png'}
          alt={content?.alt || 'Project image'}
          loading="lazy"
          className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
        />
        <button
          type="button"
          onClick={() => setLightbox({ url: content?.url, alt: content?.alt, caption: content?.caption })}
          aria-label="Open fullscreen image"
          className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100"
        >
          <Expand className="h-4 w-4" />
        </button>
      </div>
      <LightboxModal image={lightbox} onClose={() => setLightbox(null)} />
    </>
  );
}

export function ImageWithCaptionBlock({ content }) {
  return (
    <figure className="space-y-3">
      <SingleImageBlock content={content} />
      {content?.caption && (
        <figcaption className="text-center text-xs text-zinc-400 sm:text-sm">
          {content.caption}
        </figcaption>
      )}
    </figure>
  );
}

export function ImageAndTextBlock({ content }) {
  const isRight = content?.mediaPosition === 'right';
  return (
    <div className="grid items-center gap-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5 md:grid-cols-2 md:p-7">
      <div className={cn(isRight && 'md:order-2')}>
        <SingleImageBlock content={{ url: content?.url, alt: content?.alt }} />
      </div>
      <div className={cn('space-y-3', isRight && 'md:order-1')}>
        {content?.heading && <h3 className="text-2xl font-bold text-white">{content.heading}</h3>}
        <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">{content?.text}</p>
      </div>
    </div>
  );
}

export function ImageGridBlock({ content }) {
  const [lightbox, setLightbox] = useState(null);
  const cols = Number(content?.columns) === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2';
  const images = Array.isArray(content?.images) ? content.images : [];

  return (
    <>
      <div className={cn('grid gap-4', cols)}>
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setLightbox(img)}
            className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101410] text-start"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.url}
              alt={img.alt || `Gallery item ${i + 1}`}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {img.caption && (
              <p className="px-4 py-2.5 text-xs text-zinc-400">{img.caption}</p>
            )}
          </button>
        ))}
      </div>
      <LightboxModal image={lightbox} onClose={() => setLightbox(null)} />
    </>
  );
}

export function MasonryGalleryBlock({ content }) {
  const [lightbox, setLightbox] = useState(null);
  const images = Array.isArray(content?.images) ? content.images : [];
  return (
    <>
      <div className="space-y-4">
        {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
        <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setLightbox(img)}
              className="block w-full break-inside-avoid overflow-hidden rounded-2xl border border-white/10 bg-[#101410] text-start transition-transform hover:-translate-y-0.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.alt || `Masonry ${i + 1}`} loading="lazy" className="w-full object-cover" />
              {img.caption && <p className="px-3.5 py-2 text-xs text-zinc-400">{img.caption}</p>}
            </button>
          ))}
        </div>
      </div>
      <LightboxModal image={lightbox} onClose={() => setLightbox(null)} />
    </>
  );
}

export function BentoGalleryBlock({ content }) {
  const [lightbox, setLightbox] = useState(null);
  const items = Array.isArray(content?.items) ? content.items : [];
  return (
    <>
      <div className="space-y-4">
        {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
        <div className="grid gap-4 md:grid-cols-3">
          {items.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setLightbox({ url: item.url, alt: item.title, caption: item.title })}
              className={cn(
                'group relative overflow-hidden rounded-2xl border border-white/10 bg-[#101410] text-start',
                item.span === 'wide' && 'md:col-span-2'
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.title || `Bento ${i + 1}`}
                loading="lazy"
                className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {item.title && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4">
                  <span className="text-sm font-semibold text-white">{item.title}</span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
      <LightboxModal image={lightbox} onClose={() => setLightbox(null)} />
    </>
  );
}

export function CarouselBlock({ content }) {
  const slides = Array.isArray(content?.slides) ? content.slides : [];
  const [index, setIndex] = useState(0);
  if (!slides.length) return null;
  const current = slides[index % slides.length];

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101410]">
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={current.url} alt={current.title || 'Slide'} className="h-full w-full object-cover" />
        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
              className="absolute start-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md hover:bg-black/80"
            >
              <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              className="absolute end-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md hover:bg-black/80"
            >
              <ChevronRight className="h-5 w-5 rtl:rotate-180" />
            </button>
          </>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-white/10 px-5 py-3">
        <div>
          <p className="text-sm font-semibold text-white">{current.title}</p>
          {current.caption && <p className="text-xs text-zinc-400">{current.caption}</p>}
        </div>
        <span className="font-mono text-xs text-zinc-400">
          {index + 1} / {slides.length}
        </span>
      </div>
    </div>
  );
}

export function VideoPlayerBlock({ content }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101410]">
      <video
        controls
        preload="metadata"
        poster={content?.posterUrl || undefined}
        className="aspect-video w-full bg-black object-cover"
      >
        <source src={content?.url} />
      </video>
      {content?.title && (
        <p className="border-t border-white/10 px-4 py-2.5 text-xs text-zinc-400">{content.title}</p>
      )}
    </div>
  );
}

export function BeforeAfterBlock({ content }) {
  const [position, setPosition] = useState(50);

  return (
    <div className="space-y-3">
      {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
      <div className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-2xl border border-white/10 bg-[#101410]">
        {/* After layer */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={content?.afterImage}
          alt={content?.afterLabel || 'After'}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Before layer clipped */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={content?.beforeImage}
            alt={content?.beforeLabel || 'Before'}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Divider handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[#b6f04a]"
          style={{ left: `${position}%` }}
        >
          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#b6f04a] text-[#0a0c0a] shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </span>
        </div>

        <input
          type="range"
          min={5}
          max={95}
          value={position}
          aria-label="Before and after comparison slider"
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        />

        <span className="pointer-events-none absolute start-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white">
          {content?.beforeLabel || 'Before'}
        </span>
        <span className="pointer-events-none absolute end-3 top-3 rounded-full bg-[#b6f04a] px-3 py-1 text-xs font-bold text-[#0a0c0a]">
          {content?.afterLabel || 'After'}
        </span>
      </div>
    </div>
  );
}

export function AudioPlayerBlock({ content }) {
  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center justify-between">
        <p className="font-semibold text-white">{content?.title || 'Audio Track'}</p>
        {content?.duration && <span className="font-mono text-xs text-zinc-400">{content.duration}</span>}
      </div>
      <audio controls preload="metadata" className="w-full">
        <source src={content?.url} />
      </audio>
    </div>
  );
}

export function PdfPreviewBlock({ content }) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.03] p-5 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#b6f04a]/35 bg-[#b6f04a]/10 text-[#b6f04a]">
          <FileText className="h-5 w-5" />
        </div>
        <div>
          <h4 className="font-bold text-white">{content?.title || 'Document.pdf'}</h4>
          <p className="font-mono text-xs text-zinc-400">
            PDF · {content?.fileSize || '2.0 MB'} {content?.pages ? `· ${content.pages} pages` : ''}
          </p>
        </div>
      </div>
      <a
        href={content?.url || '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full border border-[#b6f04a]/50 bg-[#b6f04a]/10 px-4 py-2 text-xs font-bold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
      >
        <Download className="h-4 w-4" />
        <span>Preview / Download</span>
      </a>
    </div>
  );
}

export function DeviceMockupBlock({ content }) {
  const isMobile = content?.device === 'mobile';
  return (
    <div className="flex flex-col items-center space-y-3">
      <div
        className={cn(
          'overflow-hidden border-4 border-zinc-800 bg-[#0a0c0a] shadow-2xl',
          isMobile ? 'w-[290px] rounded-[2.2rem]' : 'w-full rounded-2xl'
        )}
      >
        <div className="flex items-center gap-1.5 border-b border-white/10 bg-zinc-900 px-4 py-2">
          <span className="h-2 w-2 rounded-full bg-zinc-600" />
          <span className="h-2 w-2 rounded-full bg-zinc-600" />
          <span className="h-2 w-2 rounded-full bg-[#b6f04a]/70" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={content?.url || '/images/portfolio/fitness-tracking-app.png'}
          alt={content?.caption || 'Device mockup'}
          loading="lazy"
          className="w-full object-cover"
        />
      </div>
      {content?.caption && <p className="text-xs text-zinc-400">{content.caption}</p>}
    </div>
  );
}
