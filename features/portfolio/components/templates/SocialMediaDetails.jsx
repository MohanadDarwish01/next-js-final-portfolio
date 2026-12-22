'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Film,
  Grid3X3,
  Layers,
  UserSquare2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import MediaLightbox from '../shared/MediaLightbox';
import ProjectDetailHeader from '../shared/ProjectDetailHeader';
import ProjectNavigation from '../shared/ProjectNavigation';

function splitTitleAccent(title = '') {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) return { main: title, accent: '' };
  const splitAt = Math.ceil(words.length / 2);
  return {
    main: words.slice(0, splitAt).join(' '),
    accent: words.slice(splitAt).join(' '),
  };
}

export default function SocialMediaDetails({
  project,
  previousProject,
  nextProject,
  copy,
  isRtl = false,
}) {
  const sm = project.socialMedia || {};
  const smCopy = copy.socialMedia;
  const assets = useMemo(
    () => (Array.isArray(sm.assets) ? sm.assets : []),
    [sm.assets]
  );

  const availableCategories = useMemo(() => {
    const present = new Set(assets.map((a) => a.category));
    const tabs = [{ id: 'all', label: `${smCopy.tabs.all} (${sm.assetsCount || assets.length})` }];
    if (present.has('feed')) tabs.push({ id: 'feed', label: smCopy.tabs.feed });
    if (present.has('carousel')) tabs.push({ id: 'carousel', label: smCopy.tabs.carousel });
    if (present.has('story')) tabs.push({ id: 'story', label: smCopy.tabs.story });
    if (present.has('banner')) tabs.push({ id: 'banner', label: smCopy.tabs.banner });
    return tabs;
  }, [assets, sm.assetsCount, smCopy.tabs]);

  const [activeTab, setActiveTab] = useState('all');
  const [carouselIndices, setCarouselIndices] = useState({});
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    items: [],
    index: 0,
  });

  const filteredAssets = useMemo(() => {
    if (activeTab === 'all') return assets;
    return assets.filter((a) => a.category === activeTab);
  }, [assets, activeTab]);

  const { main: titleMain, accent: titleAccent } = splitTitleAccent(project.title);

  const openAssetLightbox = (asset) => {
    if (asset.slides?.length) {
      const slideItems = asset.slides.map((src, i) => ({
        id: `${asset.id}-slide-${i}`,
        src,
        alt: asset.title,
        caption: `${asset.title} (${i + 1}/${asset.slides.length})`,
      }));
      setLightboxState({
        isOpen: true,
        items: slideItems,
        index: carouselIndices[asset.id] || 0,
      });
      return;
    }

    const items = filteredAssets.map((a) => ({
      id: a.id,
      src: a.src,
      alt: a.title,
      caption: `${a.title} · ${a.dimensions} (${a.typeLabel})`,
    }));
    const idx = filteredAssets.findIndex((a) => a.id === asset.id);
    setLightboxState({
      isOpen: true,
      items,
      index: Math.max(0, idx),
    });
  };

  const stepCarousel = (assetId, total, delta, e) => {
    e.stopPropagation();
    setCarouselIndices((prev) => ({
      ...prev,
      [assetId]: ((prev[assetId] || 0) + delta + total) % total,
    }));
  };

  const aspectClassMap = {
    '1/1': 'aspect-square',
    '4/5': 'aspect-[4/5]',
    '9/16': 'aspect-[9/16]',
    '16/9': 'aspect-video',
  };

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
      <ProjectDetailHeader
        backLabel={copy.backToPortfolio}
        badgeLabel={copy.typeBadges['social-media']}
        badgeVariant="lime"
      />

      {/* Campaign Header */}
      <header className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-3">
          <h1 className="text-4xl font-black tracking-tight text-white rtl:tracking-normal sm:text-5xl">
            {titleMain}{' '}
            {titleAccent && (
              <span className="text-[#b6f04a]">{titleAccent}</span>
            )}
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
            {project.description}
          </p>
        </div>

        <div className="flex flex-col items-start gap-2.5 lg:items-end">
          {sm.brandPalette?.length > 0 && (
            <div className="flex items-center gap-2 rounded-full border border-white/12 bg-[#101410]/90 px-3.5 py-2">
              {sm.brandPalette.map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  title={hex}
                  className="h-4 w-4 rounded-full border border-white/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}

          <div className="rounded-full border border-white/10 bg-[#101410]/85 px-4 py-1.5 font-mono text-xs text-zinc-300 rtl:font-sans">
            {sm.platformsCount || 1} {smCopy.platformsUnit} ·{' '}
            {sm.assetsCount || assets.length} {smCopy.assetsUnit}
          </div>
        </div>
      </header>

      {/* Asset Category Tabs */}
      {availableCategories.length > 1 && (
        <div className="mt-8 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-[#101410]/90 p-1.5">
          {availableCategories.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]',
                  isActive
                    ? 'bg-[#b6f04a] text-[#0a0c0a] shadow-[0_0_20px_-6px_rgba(182,240,74,0.8)]'
                    : 'text-zinc-400 hover:text-white'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Two-Column Campaign Presentation */}
      <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Simulated Phone Feed Preview */}
        <div className="rounded-[1.5rem] border border-white/10 bg-[#101410]/90 p-5 sm:p-6 lg:col-span-4">
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="font-mono text-xs font-bold tracking-[0.14em] text-zinc-300 rtl:font-sans rtl:tracking-normal">
              {smCopy.feedPreviewTitle}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#b6f04a] rtl:font-sans">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b6f04a]" />
              {smCopy.simulatedBadge}
            </span>
          </div>

          {/* Phone Mockup */}
          <div className="mx-auto max-w-[290px] overflow-hidden rounded-[2.2rem] border-[3px] border-zinc-700/80 bg-[#080a08] p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
            {/* Notch */}
            <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-zinc-900" />

            {/* Profile Header */}
            <div className="space-y-3 px-2 pb-3">
              <div className="flex items-center justify-between text-xs font-semibold text-white">
                <span dir="ltr">@{sm.profile?.handle || project.slug}</span>
                <span className="text-zinc-500">•••</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#b6f04a] bg-[#121612] font-mono text-xs font-bold text-[#b6f04a]">
                  {(sm.profile?.name || project.title).slice(0, 2).toUpperCase()}
                </div>

                <div className="flex flex-1 justify-around text-center">
                  <div>
                    <p className="text-xs font-bold text-white">
                      {sm.profile?.postsCount || assets.length}
                    </p>
                    <p className="text-[10px] text-zinc-500">{smCopy.postsLabel}</p>
                  </div>
                  {sm.profile?.followers && (
                    <div>
                      <p className="text-xs font-bold text-white">
                        {sm.profile.followers}
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        {smCopy.followersLabel}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-0.5 text-start">
                <p className="text-xs font-bold text-white">
                  {sm.profile?.name || project.title}
                </p>
                {sm.profile?.bio && (
                  <p className="line-clamp-2 text-[10px] leading-relaxed text-zinc-400">
                    {sm.profile.bio}
                  </p>
                )}
              </div>

              {/* Feed Tab Bar */}
              <div className="grid grid-cols-3 border-t border-white/10 pt-2 text-zinc-500">
                <div className="flex justify-center border-b border-[#b6f04a] pb-1.5 text-[#b6f04a]">
                  <Grid3X3 className="h-3.5 w-3.5" />
                </div>
                <div className="flex justify-center pb-1.5">
                  <Film className="h-3.5 w-3.5" />
                </div>
                <div className="flex justify-center pb-1.5">
                  <UserSquare2 className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>

            {/* 3x3 Feed Grid driven by actual project assets */}
            <div className="grid grid-cols-3 gap-1">
              {assets.slice(0, 9).map((asset) => (
                <button
                  key={`phone-${asset.id}`}
                  type="button"
                  onClick={() => openAssetLightbox(asset)}
                  aria-label={asset.title}
                  className="group relative aspect-square cursor-pointer overflow-hidden bg-[#121612] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#b6f04a]"
                >
                  <Image
                    src={asset.src}
                    alt={asset.title}
                    fill
                    sizes="90px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {asset.slides?.length > 1 && (
                    <Layers className="absolute end-1 top-1 h-3 w-3 text-white drop-shadow" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Deliverables Showcase */}
        <div className="relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#101410]/90 p-5 sm:p-6 lg:col-span-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#b6f04a]/70 to-transparent"
          />

          <div className="mb-6">
            <h2 className="font-mono text-xs font-bold tracking-[0.14em] text-zinc-200 rtl:font-sans rtl:tracking-normal">
              {smCopy.deliverablesTitle}
            </h2>
            <p className="mt-1 text-xs text-zinc-500">{smCopy.deliverablesSub}</p>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredAssets.map((asset) => {
              const activeSlide = carouselIndices[asset.id] || 0;
              const currentSrc = asset.slides?.length
                ? asset.slides[activeSlide] || asset.src
                : asset.src;
              const aspectClass =
                aspectClassMap[asset.aspectRatio] || 'aspect-[4/5]';

              return (
                <div
                  key={asset.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e0b] transition-all duration-300 hover:border-[#b6f04a]/55 hover:shadow-[0_0_28px_-12px_rgba(182,240,74,0.45)]"
                >
                  <div
                    onClick={() => openAssetLightbox(asset)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openAssetLightbox(asset);
                      }
                    }}
                    aria-label={`${smCopy.openPreview}: ${asset.title}`}
                    className={cn(
                      'relative w-full cursor-pointer overflow-hidden bg-[#080a08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]',
                      aspectClass
                    )}
                  >
                    <Image
                      src={currentSrc}
                      alt={asset.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 45vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />

                    {/* Carousel controls if multi-slide */}
                    {asset.slides?.length > 1 && (
                      <>
                        <span
                          dir="ltr"
                          className="absolute start-2.5 top-2.5 z-10 rounded-full border border-white/15 bg-[#0a0c0a]/80 px-2 py-0.5 font-mono text-[10px] font-bold text-[#b6f04a] backdrop-blur-md"
                        >
                          {activeSlide + 1}/{asset.slides.length} {smCopy.slidesLabel}
                        </span>
                        <div className="absolute inset-x-2 top-1/2 z-10 flex -translate-y-1/2 justify-between opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={(e) =>
                              stepCarousel(asset.id, asset.slides.length, -1, e)
                            }
                            aria-label="Previous slide"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#0a0c0a]/85 text-white hover:text-[#b6f04a]"
                          >
                            <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) =>
                              stepCarousel(asset.id, asset.slides.length, 1, e)
                            }
                            aria-label="Next slide"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#0a0c0a]/85 text-white hover:text-[#b6f04a]"
                          >
                            <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Asset Footer */}
                  <div className="flex items-center justify-between gap-2 border-t border-white/8 px-3.5 py-2.5">
                    <span className="truncate rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-zinc-400 rtl:font-sans">
                      {asset.dimensions} · {asset.typeLabel}
                    </span>

                    <button
                      type="button"
                      onClick={() => openAssetLightbox(asset)}
                      aria-label={smCopy.openPreview}
                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-[#b6f04a]/15 hover:text-[#b6f04a]"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ProjectNavigation
        previousProject={previousProject}
        nextProject={nextProject}
        previousLabel={copy.previousShort}
        nextLabel={copy.nextShort}
        centerText={`${smCopy.footerExplorePrefix} · ${
          sm.assetsCount || assets.length
        } ${smCopy.highResAssetsLabel}`}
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
