'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Layers,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import MediaLightbox from '../shared/MediaLightbox';
import ProjectDetailHeader from '../shared/ProjectDetailHeader';
import ProjectNavigation from '../shared/ProjectNavigation';

function splitTitleAccent(title = '') {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) return { main: title, accent: '' };
  const splitAt = Math.max(1, Math.ceil(words.length / 2));
  return {
    main: words.slice(0, splitAt).join(' '),
    accent: words.slice(splitAt).join(' '),
  };
}

export default function CaseStudyDetails({
  project,
  previousProject,
  nextProject,
  copy,
  isRtl = false,
}) {
  const cs = useMemo(() => project.caseStudy || {}, [project.caseStudy]);
  const csCopy = copy.caseStudy;

  const availableSections = useMemo(() => {
    const sections = [];
    if (cs.overview) sections.push('overview');
    if (cs.challenge || project.researchFindings?.length) sections.push('challenge');
    if (cs.userFlows?.images?.length || cs.userFlows?.summary) sections.push('user-flows');
    if (cs.designSystem) sections.push('design-system');
    if (cs.finalImpact) sections.push('final-impact');
    return sections;
  }, [cs, project.researchFindings]);

  const navItems = useMemo(
    () => csCopy.navSections.filter((s) => availableSections.includes(s.id)),
    [csCopy.navSections, availableSections]
  );

  const [activeSection, setActiveSection] = useState(
    navItems[0]?.id || 'overview'
  );
  const [lightboxState, setLightboxState] = useState({
    isOpen: false,
    items: [],
    index: 0,
  });

  useEffect(() => {
    if (!navItems.length) return;

    const elements = navItems
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [navItems]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSection(id);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openLightbox = (items, index = 0) => {
    if (!items?.length) return;
    setLightboxState({ isOpen: true, items, index });
  };

  const { main: titleMain, accent: titleAccent } = splitTitleAccent(project.title);

  const metaItems = [
    cs.role && { label: csCopy.roleLabel, value: cs.role, accent: false },
    cs.timeline && { label: csCopy.timelineLabel, value: cs.timeline, accent: false },
    cs.platform && { label: csCopy.platformLabel, value: cs.platform, accent: false },
    cs.impact && { label: csCopy.impactLabel, value: cs.impact, accent: true },
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
      <ProjectDetailHeader
        backLabel={copy.backToPortfolio}
        badgeLabel={copy.typeBadges['case-study']}
        badgeVariant="lime"
      />

      {/* Two-Column Hero */}
      <section className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-6">
          {project.featured && (
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.18em] text-[#b6f04a] rtl:font-sans rtl:tracking-normal">
              <span className="h-2 w-2 rounded-full bg-[#b6f04a]" />
              <span>{csCopy.featuredBadge}</span>
            </div>
          )}

          <h1 className="text-4xl font-black leading-[1.08] tracking-tight text-white rtl:leading-[1.22] rtl:tracking-normal sm:text-5xl lg:text-[3.35rem]">
            {titleMain}{' '}
            {titleAccent && (
              <span className="text-[#b6f04a]">{titleAccent}</span>
            )}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-zinc-400">
            {project.description}
          </p>

          {metaItems.length > 0 && (
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-[#101410]/90 p-5 backdrop-blur-xl sm:grid-cols-4">
              {metaItems.map((meta) => (
                <div key={meta.label} className="space-y-1">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 rtl:font-sans rtl:tracking-normal">
                    {meta.label}
                  </p>
                  <p
                    className={cn(
                      'text-sm font-bold',
                      meta.accent ? 'text-[#b6f04a]' : 'text-white'
                    )}
                  >
                    {meta.value}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Showcase Image */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-[1.5rem] border border-white/12 bg-[#101410] p-3 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-16 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-[#b6f04a] to-transparent"
            />
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0b0e0b]">
              {project.image && (
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Section Nav + Case Study Body */}
      {navItems.length > 0 && (
        <section className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Mobile Compact Section Nav */}
          <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={cn(
                    'shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                    isActive
                      ? 'border-[#b6f04a] bg-[#b6f04a]/15 text-[#b6f04a]'
                      : 'border-white/10 bg-[#101410] text-zinc-400'
                  )}
                >
                  <span className="font-mono me-1.5">{item.num}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop Sticky Timeline Nav */}
          <aside className="hidden lg:col-span-3 lg:block">
            <nav
              aria-label="Case study sections"
              className="sticky top-28 space-y-1 ps-2"
            >
              <div className="relative space-y-6 border-s border-white/10 ps-6">
                {navItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={cn(
                        'group relative flex w-full cursor-pointer items-center gap-3 text-start text-sm transition-colors focus-visible:outline-none focus-visible:text-[#b6f04a]',
                        isActive
                          ? 'font-semibold text-[#b6f04a]'
                          : 'text-zinc-500 hover:text-zinc-200'
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute -start-[29px] h-2.5 w-2.5 rounded-full border transition-all',
                          isActive
                            ? 'border-[#b6f04a] bg-[#b6f04a] shadow-[0_0_12px_rgba(182,240,74,0.9)]'
                            : 'border-zinc-700 bg-[#101410] group-hover:border-zinc-400'
                        )}
                      />
                      <span className="font-mono text-xs opacity-70">
                        {item.num}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </aside>

          {/* Main Case Study Content */}
          <div className="space-y-8 lg:col-span-9">
            {/* 01 Overview */}
            {cs.overview && (
              <article
                id="overview"
                className="scroll-mt-28 rounded-[1.5rem] border border-white/10 bg-[#101410]/90 p-6 sm:p-8"
              >
                <div className="mb-2 flex items-center gap-2.5">
                  <KeyRound className="h-5 w-5 text-[#b6f04a]" />
                  <h2 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                    <span className="font-mono text-[#b6f04a]">01 /</span>{' '}
                    {csCopy.problemSolutionHeading}
                  </h2>
                </div>
                <p className="mb-6 text-sm text-zinc-400">
                  {csCopy.problemSolutionSub}
                </p>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {cs.overview.problem && (
                    <div className="rounded-2xl border border-white/8 bg-[#0b0e0b]/90 p-5">
                      <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-white">
                        <AlertCircle className="h-4 w-4 text-[#b6f04a]" />
                        <span>{csCopy.challengeCardTitle}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-zinc-400">
                        {cs.overview.problem}
                      </p>
                    </div>
                  )}

                  {cs.overview.solution && (
                    <div className="rounded-2xl border border-white/8 bg-[#0b0e0b]/90 p-5">
                      <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-white">
                        <Sparkles className="h-4 w-4 text-[#b6f04a]" />
                        <span>{csCopy.solutionCardTitle}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-zinc-400">
                        {cs.overview.solution}
                      </p>
                    </div>
                  )}
                </div>

                {cs.overview.tags?.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {cs.overview.tags.map((tag, idx) => (
                      <span
                        key={tag}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium',
                          idx === cs.overview.tags.length - 1
                            ? 'border-[#b6f04a]/40 bg-[#b6f04a]/10 text-[#b6f04a]'
                            : 'border-white/10 bg-white/[0.03] text-zinc-300'
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            idx === cs.overview.tags.length - 1
                              ? 'bg-[#b6f04a]'
                              : 'bg-zinc-500'
                          )}
                        />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            )}

            {/* 02 The Challenge & Research */}
            {(cs.challenge || cs.researchFindings?.length > 0) && (
              <article
                id="challenge"
                className="scroll-mt-28 rounded-[1.5rem] border border-white/10 bg-[#101410]/90 p-6 sm:p-8"
              >
                <h2 className="mb-4 text-lg font-extrabold text-white sm:text-xl">
                  <span className="font-mono text-[#b6f04a]">02 /</span>{' '}
                  {csCopy.challengeCardTitle}
                </h2>
                {cs.challenge?.summary && (
                  <p className="mb-5 text-sm leading-relaxed text-zinc-300">
                    {cs.challenge.summary}
                  </p>
                )}
                {cs.challenge?.painPoints?.length > 0 && (
                  <ul className="space-y-2.5">
                    {cs.challenge.painPoints.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-zinc-400"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b6f04a]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {cs.researchFindings?.length > 0 && (
                  <div className="mt-6 rounded-2xl border border-[#b6f04a]/20 bg-[#b6f04a]/[0.04] p-5">
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#b6f04a]">
                      {csCopy.researchHeading}
                    </h3>
                    <ul className="space-y-2">
                      {cs.researchFindings.map((finding) => (
                        <li
                          key={finding}
                          className="flex items-start gap-2 text-sm text-zinc-300"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#b6f04a]" />
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            )}

            {/* 03 User Flows */}
            {cs.userFlows && (
              <article
                id="user-flows"
                className="scroll-mt-28 rounded-[1.5rem] border border-white/10 bg-[#101410]/90 p-6 sm:p-8"
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <Workflow className="h-5 w-5 text-[#b6f04a]" />
                  <h2 className="text-lg font-extrabold text-white sm:text-xl">
                    <span className="font-mono text-[#b6f04a]">03 /</span>{' '}
                    {csCopy.userFlowsHeading}
                  </h2>
                </div>
                {cs.userFlows.summary && (
                  <p className="mb-6 text-sm leading-relaxed text-zinc-400">
                    {cs.userFlows.summary}
                  </p>
                )}
                {cs.userFlows.images?.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {cs.userFlows.images.map((img, idx) => (
                      <button
                        key={img.id || idx}
                        type="button"
                        onClick={() => openLightbox(cs.userFlows.images, idx)}
                        className="group cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e0b] text-start transition-all hover:border-[#b6f04a]/50"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          <Image
                            src={img.src}
                            alt={img.alt || project.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 35vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        {img.caption && (
                          <p className="border-t border-white/8 px-4 py-3 text-xs text-zinc-400">
                            {img.caption}
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            )}

            {/* 04 Design System */}
            {cs.designSystem && (
              <article
                id="design-system"
                className="scroll-mt-28 rounded-[1.5rem] border border-white/10 bg-[#101410]/90 p-6 sm:p-8"
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <Layers className="h-5 w-5 text-[#b6f04a]" />
                  <h2 className="text-lg font-extrabold text-white sm:text-xl">
                    <span className="font-mono text-[#b6f04a]">04 /</span>{' '}
                    {csCopy.designSystemHeading}
                  </h2>
                </div>
                {cs.designSystem.summary && (
                  <p className="mb-5 text-sm leading-relaxed text-zinc-400">
                    {cs.designSystem.summary}
                  </p>
                )}
                {cs.designSystem.tokens?.length > 0 && (
                  <div className="mb-6 flex flex-wrap gap-2">
                    {cs.designSystem.tokens.map((token) => (
                      <span
                        key={token}
                        className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-zinc-200"
                      >
                        {token}
                      </span>
                    ))}
                  </div>
                )}
                {cs.designSystem.image && (
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e0b]">
                    <Image
                      src={cs.designSystem.image}
                      alt={csCopy.designSystemHeading}
                      fill
                      sizes="(max-width: 1024px) 100vw, 65vw"
                      className="object-cover"
                    />
                  </div>
                )}
              </article>
            )}

            {/* 05 Final Impact */}
            {cs.finalImpact && (
              <article
                id="final-impact"
                className="scroll-mt-28 rounded-[1.5rem] border border-white/10 bg-[#101410]/90 p-6 sm:p-8"
              >
                <h2 className="mb-3 text-lg font-extrabold text-white sm:text-xl">
                  <span className="font-mono text-[#b6f04a]">05 /</span>{' '}
                  {csCopy.finalImpactHeading}
                </h2>
                {cs.finalImpact.summary && (
                  <p className="mb-6 text-sm leading-relaxed text-zinc-400">
                    {cs.finalImpact.summary}
                  </p>
                )}
                {cs.finalImpact.outcomes?.length > 0 && (
                  <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {cs.finalImpact.outcomes.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-[#b6f04a]/25 bg-[#0b0e0b] p-4"
                      >
                        <p className="text-2xl font-black text-[#b6f04a]">
                          {item.value}
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {cs.finalImpact.screenshots?.length > 0 && (
                  <div className="space-y-4">
                    {cs.finalImpact.screenshots.map((shot, idx) => (
                      <button
                        key={shot.id || idx}
                        type="button"
                        onClick={() =>
                          openLightbox(cs.finalImpact.screenshots, idx)
                        }
                        className="group block w-full cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e0b] text-start hover:border-[#b6f04a]/50"
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden">
                          <Image
                            src={shot.src}
                            alt={shot.alt || project.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 65vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </article>
            )}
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
