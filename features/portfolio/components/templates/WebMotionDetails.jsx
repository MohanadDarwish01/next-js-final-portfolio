'use client';

import Image from 'next/image';
import {
  CheckCircle2,
  ExternalLink,
  Monitor,
  Smartphone,
  Sparkles,
  Tablet,
} from 'lucide-react';
import ProjectDetailHeader from '../shared/ProjectDetailHeader';
import ProjectNavigation from '../shared/ProjectNavigation';

export default function WebMotionDetails({
  project,
  previousProject,
  nextProject,
  copy,
}) {
  const wm = project.webMotion || {};
  const wmCopy = copy.webMotion;

  const isValidLiveUrl =
    typeof wm.liveUrl === 'string' &&
    (wm.liveUrl.startsWith('https://') || wm.liveUrl.startsWith('http://'));

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
      <ProjectDetailHeader
        backLabel={copy.backToPortfolio}
        badgeLabel={copy.typeBadges['web-motion']}
        badgeVariant="lime"
      />

      {/* Hero Overview */}
      <header className="mt-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl space-y-4">
          <h1 className="text-4xl font-black tracking-tight text-white rtl:tracking-normal sm:text-5xl lg:text-6xl">
            {project.title}
          </h1>
          <p className="text-base leading-relaxed text-zinc-400">
            {wm.overview || project.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isValidLiveUrl && (
            <a
              href={wm.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#b6f04a] px-5 py-2.5 text-xs font-extrabold text-[#0a0c0a] shadow-[0_0_24px_-4px_rgba(182,240,74,0.85)] transition-transform hover:scale-[1.03]"
            >
              <span>{wmCopy.liveSiteCta}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {project.year && (
            <span className="rounded-full border border-white/12 bg-[#101410] px-4 py-2 font-mono text-xs text-zinc-300">
              {project.year}
            </span>
          )}
        </div>
      </header>

      {/* Desktop Showcase */}
      {wm.desktopPreview && (
        <section className="mt-10">
          <div className="relative overflow-hidden rounded-[1.5rem] border border-white/12 bg-[#101410] p-3 sm:p-4">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-20 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#b6f04a] to-transparent"
            />
            <div className="mb-3 flex items-center justify-between px-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#b6f04a]/80" />
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-400">
                <Monitor className="h-3.5 w-3.5 text-[#b6f04a]" />
                {wmCopy.desktopLabel}
              </span>
            </div>
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#0b0e0b]">
              <Image
                src={wm.desktopPreview}
                alt={`${project.title} — ${wmCopy.desktopLabel}`}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* Tablet & Mobile Previews */}
      {(wm.tabletPreview || wm.mobilePreview) && (
        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12">
          {wm.tabletPreview && (
            <div className="rounded-[1.35rem] border border-white/10 bg-[#101410] p-4 md:col-span-8">
              <div className="mb-3 flex items-center gap-2 font-mono text-xs text-zinc-400">
                <Tablet className="h-4 w-4 text-[#b6f04a]" />
                <span>{wmCopy.tabletLabel}</span>
              </div>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0b0e0b]">
                <Image
                  src={wm.tabletPreview}
                  alt={`${project.title} — ${wmCopy.tabletLabel}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="object-cover"
                />
              </div>
            </div>
          )}

          {wm.mobilePreview && (
            <div className="rounded-[1.35rem] border border-white/10 bg-[#101410] p-4 md:col-span-4">
              <div className="mb-3 flex items-center gap-2 font-mono text-xs text-zinc-400">
                <Smartphone className="h-4 w-4 text-[#b6f04a]" />
                <span>{wmCopy.mobileLabel}</span>
              </div>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#0b0e0b]">
                <Image
                  src={wm.mobilePreview}
                  alt={`${project.title} — ${wmCopy.mobileLabel}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 30vw"
                  className="object-cover"
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* Motion Showcase (HTML5 Video with poster & no autoplay with sound) */}
      {wm.motionShowcase && (
        <section className="mt-12 rounded-[1.5rem] border border-white/10 bg-[#101410] p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#b6f04a]" />
            <h2 className="text-xl font-bold text-white">
              {wmCopy.motionHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <h3 className="text-lg font-bold text-white">
                {wm.motionShowcase.title}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-400">
                {wm.motionShowcase.description}
              </p>
              {wm.motionShowcase.highlights?.length > 0 && (
                <ul className="space-y-2 pt-2">
                  {wm.motionShowcase.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-sm text-zinc-300"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#b6f04a]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-7">
              {wm.motionShowcase.videoSrc ? (
                <video
                  controls
                  muted
                  playsInline
                  preload="none"
                  poster={wm.motionShowcase.posterSrc || wm.desktopPreview}
                  className="aspect-video w-full rounded-2xl border border-white/10 bg-[#0b0e0b] object-cover"
                >
                  <source src={wm.motionShowcase.videoSrc} type="video/mp4" />
                </video>
              ) : (
                wm.motionShowcase.posterSrc && (
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e0b]">
                    <Image
                      src={wm.motionShowcase.posterSrc}
                      alt={wm.motionShowcase.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover"
                    />
                  </div>
                )
              )}
            </div>
          </div>
        </section>
      )}

      {/* Technologies & Deliverables */}
      <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {wm.technologies?.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-[#101410] p-6">
            <h2 className="mb-4 text-base font-bold text-white">
              {wmCopy.techHeading}
            </h2>
            <div className="flex flex-wrap gap-2">
              {wm.technologies.map((tech) => (
                <span
                  key={tech.name}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200"
                >
                  {tech.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {wm.deliverablesList?.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-[#101410] p-6">
            <h2 className="mb-4 text-base font-bold text-white">
              {wmCopy.deliverablesHeading}
            </h2>
            <ul className="space-y-2">
              {wm.deliverablesList.map((d) => (
                <li
                  key={d}
                  className="flex items-center gap-2 text-sm text-zinc-300"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#b6f04a]" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <ProjectNavigation
        previousProject={previousProject}
        nextProject={nextProject}
        previousLabel={copy.previousShort}
        nextLabel={copy.nextShort}
      />
    </div>
  );
}
