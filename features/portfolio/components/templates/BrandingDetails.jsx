'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Check, Copy, Palette, Sparkles, Type } from 'lucide-react';
import { cn } from '@/lib/utils';
import MediaLightbox from '../shared/MediaLightbox';
import ProjectDetailHeader from '../shared/ProjectDetailHeader';
import ProjectNavigation from '../shared/ProjectNavigation';

export default function BrandingDetails({
  project,
  previousProject,
  nextProject,
  copy,
  isRtl = false,
}) {
  const brand = project.branding || {};
  const brCopy = copy.branding;
  const [copiedHex, setCopiedHex] = useState(null);
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    items: [],
    index: 0,
  });

  const handleCopyHex = async (hex) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const applications = Array.isArray(brand.applications)
    ? brand.applications
    : [];

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
      <ProjectDetailHeader
        backLabel={copy.backToPortfolio}
        badgeLabel={copy.typeBadges.branding}
        badgeVariant="lime"
      />

      {/* Editorial Hero */}
      <header className="mt-10 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h1 className="text-4xl font-black tracking-tight text-white rtl:tracking-normal sm:text-5xl lg:text-6xl">
            {project.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-zinc-400">
            {brand.introduction || project.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
          {project.client && (
            <div className="rounded-2xl border border-white/10 bg-[#101410] px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                {copy.clientLabel}
              </p>
              <p className="mt-0.5 text-sm font-bold text-white">
                {project.client}
              </p>
            </div>
          )}
          {project.year && (
            <div className="rounded-2xl border border-white/10 bg-[#101410] px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                {copy.yearLabel}
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-[#b6f04a]">
                {project.year}
              </p>
            </div>
          )}
        </div>
      </header>

      {/* Concept & Logo Showcase */}
      {brand.logoShowcase?.variations?.length > 0 && (
        <section className="mt-12 space-y-6">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#b6f04a]" />
            <h2 className="text-xl font-bold text-white">
              {brCopy.logoHeading}
            </h2>
          </div>

          {brand.concept && (
            <p className="max-w-3xl text-sm leading-relaxed text-zinc-400">
              {brand.concept}
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {brand.logoShowcase.variations.map((v) => (
              <div
                key={v.name}
                className="overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#101410]"
              >
                <div
                  className={cn(
                    'flex h-44 items-center justify-center border-b border-white/8 p-6',
                    v.variant === 'light'
                      ? 'bg-zinc-100 text-[#0a0c0a]'
                      : v.variant === 'lime'
                      ? 'bg-[#b6f04a] text-[#0a0c0a]'
                      : 'bg-[#0a0c0a] text-white'
                  )}
                >
                  <span className="text-2xl font-black tracking-tight">
                    {brand.logoShowcase.primaryName || project.client || project.title}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-bold text-white">{v.name}</h3>
                  {v.description && (
                    <p className="mt-1 text-xs text-zinc-400">{v.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Color Palette with Copy HEX */}
      {brand.colorPalette?.length > 0 && (
        <section className="mt-14 space-y-6">
          <div className="flex items-center gap-2.5">
            <Palette className="h-5 w-5 text-[#b6f04a]" />
            <h2 className="text-xl font-bold text-white">
              {brCopy.paletteHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {brand.colorPalette.map((swatch) => {
              const isCopied = copiedHex === swatch.hex;
              return (
                <div
                  key={swatch.hex}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#101410]"
                >
                  <div
                    className="h-24 w-full border-b border-white/10"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white">
                        {swatch.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        aria-label={`${brCopy.copyHex} ${swatch.hex}`}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] font-semibold text-zinc-300 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-[#b6f04a]" />
                            <span>{brCopy.copiedHex}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>{swatch.hex}</span>
                          </>
                        )}
                      </button>
                    </div>
                    {swatch.usage && (
                      <p className="text-xs text-zinc-400">{swatch.usage}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Typography System */}
      {brand.typography?.length > 0 && (
        <section className="mt-14 space-y-6">
          <div className="flex items-center gap-2.5">
            <Type className="h-5 w-5 text-[#b6f04a]" />
            <h2 className="text-xl font-bold text-white">
              {brCopy.typographyHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {brand.typography.map((typeItem) => (
              <div
                key={typeItem.role}
                className="rounded-2xl border border-white/10 bg-[#101410] p-6"
              >
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/8 pb-3">
                  <span className="text-xs font-semibold text-[#b6f04a]">
                    {typeItem.role}
                  </span>
                  <span className="font-mono text-xs text-zinc-400">
                    {typeItem.fontFamily} · {typeItem.weights}
                  </span>
                </div>
                <p className="text-2xl font-bold text-white sm:text-3xl">
                  {typeItem.sample}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Guidelines */}
      {brand.guidelines?.length > 0 && (
        <section className="mt-14 space-y-6">
          <h2 className="text-xl font-bold text-white">
            {brCopy.guidelinesHeading}
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {brand.guidelines.map((g) => (
              <div
                key={g.title}
                className="rounded-2xl border border-white/10 bg-[#101410] p-6"
              >
                <h3 className="text-base font-bold text-white">{g.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {g.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Brand Applications & Mockups */}
      {applications.length > 0 && (
        <section className="mt-14 space-y-6">
          <h2 className="text-xl font-bold text-white">
            {brCopy.applicationsHeading}
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {applications.map((app, idx) => (
              <button
                key={app.id || idx}
                type="button"
                onClick={() =>
                  setLightboxState({
                    isOpen: true,
                    items: applications.map((a) => ({
                      id: a.id,
                      src: a.src,
                      alt: a.title,
                      caption: `${a.title} · ${a.category}`,
                    })),
                    index: idx,
                  })
                }
                className="group cursor-pointer overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#101410] text-start transition-all hover:border-[#b6f04a]/60"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0b0e0b]">
                  <Image
                    src={app.src}
                    alt={app.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#b6f04a]">
                    {app.category}
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-white">
                    {app.title}
                  </h3>
                </div>
              </button>
            ))}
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
        items={lightboxState.items}
        initialIndex={lightboxState.index}
        isOpen={lightboxState.isOpen}
        onClose={() => setLightboxState((prev) => ({ ...prev, isOpen: false }))}
        isRtl={isRtl}
        labels={{
          close: copy.photoshoot.closeLightbox,
          prev: copy.photoshoot.prevImage,
          next: copy.photoshoot.nextImage,
        }}
      />
    </div>
  );
}
