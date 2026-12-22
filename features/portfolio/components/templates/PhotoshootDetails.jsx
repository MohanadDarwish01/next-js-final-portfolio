'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import MediaLightbox from '../shared/MediaLightbox';
import ProjectDetailHeader from '../shared/ProjectDetailHeader';
import ProjectNavigation from '../shared/ProjectNavigation';

function splitTitleAccent(title = '') {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) return { main: title, accent: '' };
  const last = words[words.length - 1];
  return {
    main: words.slice(0, -1).join(' '),
    accent: last,
  };
}

export default function PhotoshootDetails({
  project,
  previousProject,
  nextProject,
  copy,
  isRtl = false,
}) {
  const ps = project.photoshoot || {};
  const psCopy = copy.photoshoot;
  const photos = Array.isArray(ps.photos) ? ps.photos : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const { main: titleMain, accent: titleAccent } = splitTitleAccent(project.title);

  const metaChunks = [
    ps.camera && `${psCopy.cameraLabel}: ${ps.camera}`,
    ps.lens && `${psCopy.lensLabel}: ${ps.lens}`,
    ps.lighting && `${psCopy.lightingLabel}: ${ps.lighting}`,
    (ps.framesCount || photos.length) &&
      `${ps.framesCount || photos.length} ${psCopy.framesUnit}`,
  ].filter(Boolean);

  const openPhotoAt = (idx) => {
    setActiveIndex(idx);
    setLightboxOpen(true);
  };

  // Asymmetric Bento slots for first 5 photos, plus responsive grid for any extras
  const heroPhoto = photos[0];
  const rightStack = photos.slice(1, 3);
  const bottomWide = photos.slice(3, 5);
  const extraPhotos = photos.slice(5);

  const renderPhotoCard = (photo, idx, className = '') => {
    if (!photo) return null;
    const isActive = activeIndex === idx;
    const indexBadge = String(idx + 1).padStart(2, '0');

    return (
      <button
        key={photo.id || idx}
        type="button"
        onClick={() => openPhotoAt(idx)}
        aria-label={`${psCopy.openImagePrefix} ${indexBadge}: ${photo.alt || project.title}`}
        className={cn(
          'group relative block w-full cursor-pointer overflow-hidden rounded-[1.25rem] border bg-[#0b0e0b] text-start transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]',
          isActive
            ? 'border-[#b6f04a] shadow-[0_0_32px_-12px_rgba(182,240,74,0.65)]'
            : 'border-white/10 hover:border-[#b6f04a]/60',
          className
        )}
      >
        <Image
          src={photo.src}
          alt={photo.alt || `${project.title} ${indexBadge}`}
          fill
          sizes="(max-width: 768px) 100vw, 55vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <span
          dir="ltr"
          className={cn(
            'absolute start-3.5 top-3.5 z-10 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold backdrop-blur-md transition-colors',
            isActive
              ? 'border-[#b6f04a]/60 bg-[#0a0c0a]/85 text-[#b6f04a]'
              : 'border-white/15 bg-[#0a0c0a]/75 text-zinc-300'
          )}
        >
          {indexBadge}
        </span>
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
      <ProjectDetailHeader
        backLabel={copy.backToPortfolio}
        badgeLabel={copy.typeBadges.photoshoot}
      />

      {/* Title + Metadata Bar + Lightbox CTA */}
      <header className="mt-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <h1 className="text-3xl font-black tracking-tight text-white rtl:tracking-normal sm:text-4xl lg:text-5xl">
          {titleMain}{' '}
          {titleAccent && (
            <span className="text-[#b6f04a]">{titleAccent}</span>
          )}
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#101410]/90 p-2 ps-4 backdrop-blur-xl">
          {metaChunks.length > 0 && (
            <p className="font-mono text-[11px] text-zinc-300 rtl:font-sans">
              {metaChunks.join('  ·  ')}
            </p>
          )}

          {photos.length > 0 && (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#b6f04a] px-4 py-2 font-mono text-xs font-extrabold tracking-wide text-[#0a0c0a] transition-transform hover:scale-[1.02] hover:bg-[#c8f76c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rtl:font-sans"
            >
              <span>{psCopy.lightboxButton}</span>
              <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
            </button>
          )}
        </div>
      </header>

      {/* Asymmetric Bento Gallery */}
      {photos.length > 0 && (
        <section aria-label={project.title} className="mt-8 space-y-4">
          {/* Top Row: 1 Large Left (7 cols) + 2 Stacked Right (5 cols) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {heroPhoto && (
              <div
                className={cn(
                  rightStack.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
                )}
              >
                {renderPhotoCard(
                  heroPhoto,
                  0,
                  'aspect-[16/10] lg:h-[440px] lg:aspect-auto'
                )}
              </div>
            )}

            {rightStack.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                {rightStack.map((photo, idx) =>
                  renderPhotoCard(
                    photo,
                    idx + 1,
                    'aspect-[16/10] lg:h-[212px] lg:aspect-auto'
                  )
                )}
              </div>
            )}
          </div>

          {/* Bottom Wide Row (2 photos) */}
          {bottomWide.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {bottomWide.map((photo, idx) =>
                renderPhotoCard(photo, idx + 3, 'aspect-[16/9] sm:h-[240px] sm:aspect-auto')
              )}
            </div>
          )}

          {/* Extra Photos if gallery > 5 */}
          {extraPhotos.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {extraPhotos.map((photo, idx) =>
                renderPhotoCard(photo, idx + 5, 'aspect-[16/10]')
              )}
            </div>
          )}

          {/* Gallery Counter & Quick Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
            <p className="font-mono text-xs text-zinc-400 rtl:font-sans">
              <span className="font-bold text-white">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>{' '}
              / {String(photos.length).padStart(2, '0')}
              {ps.seriesName ? ` · ${ps.seriesName}` : ''}
            </p>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {photos.map((photo, idx) => (
                  <button
                    key={photo.id || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`${idx + 1}`}
                    className={cn(
                      'h-1.5 cursor-pointer rounded-full transition-all',
                      activeIndex === idx
                        ? 'w-5 bg-[#b6f04a]'
                        : 'w-1.5 bg-white/20 hover:bg-white/40'
                    )}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (prev) => (prev - 1 + photos.length) % photos.length
                    )
                  }
                  aria-label={psCopy.prevImage}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#101410] text-zinc-300 transition-colors hover:border-[#b6f04a]/60 hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % photos.length)
                  }
                  aria-label={psCopy.nextImage}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#101410] text-zinc-300 transition-colors hover:border-[#b6f04a]/60 hover:text-white"
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <ProjectNavigation
        previousProject={previousProject}
        nextProject={nextProject}
        previousLabel={copy.previousShort}
        nextLabel={copy.nextShort}
      />

      <MediaLightbox
        items={photos}
        initialIndex={activeIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        isRtl={isRtl}
        labels={{
          close: psCopy.closeLightbox,
          prev: psCopy.prevImage,
          next: psCopy.nextImage,
        }}
      />
    </div>
  );
}
