'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Edit3,
  Globe,
  Layers,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BlockRenderer from '@/features/blocks/components/BlockRenderer';
import { adaptProjectToCard } from '@/features/projects/adapters/portfolio.adapter';

export default function ProjectDetailsClient({
  project,
  adjacent = { previous: null, next: null, related: [] },
  initialLang = 'en',
  isPreview = false,
}) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';

  const revision = isPreview
    ? project.draftRevision || project.publishedRevision
    : project.publishedRevision || project.draftRevision;

  const theme = revision?.themeConfig || {};
  const blocks = useMemo(() => revision?.blocks || [], [revision]);

  const chapters = useMemo(
    () =>
      blocks
        .filter((b) => b.type === 'heading' && b.content?.isChapter && b.visible !== false)
        .map((b, i) => ({
          id: b.content.chapterId || b.id,
          label: b.content.text,
          index: i + 1,
        })),
    [blocks]
  );

  const title = revision?.title?.[lang] || revision?.title?.en || 'Untitled Project';
  const summary = revision?.summary?.[lang] || revision?.summary?.en || '';
  const categoryLabel =
    revision?.categoryLabel?.[lang] || revision?.categoryLabel?.en || project.industry;

  const prevCard = adjacent.previous ? adaptProjectToCard(adjacent.previous, lang) : null;
  const nextCard = adjacent.next ? adaptProjectToCard(adjacent.next, lang) : null;
  const relatedCards = (adjacent.related || []).map((p) => adaptProjectToCard(p, lang));

  return (
    <main
      style={{
        backgroundColor: theme.backgroundColor || 'var(--color-bg-page)',
        color: theme.textColor || 'var(--color-text-primary)',
        '--project-accent': theme.accentColor || '#b6f04a',
      }}
      className="min-h-screen pb-24 pt-28 sm:pt-36"
    >
      {/* Preview Banner */}
      {isPreview && (
        <div className="mx-auto mb-6 max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 px-5 py-3 text-xs text-amber-200">
            <span>
              <strong>Draft Preview Mode</strong> — Viewing unpublished changes.
            </span>
            <Link
              href={`/dashboard/projects/${project.id}/edit`}
              className="inline-flex items-center gap-1.5 font-bold text-amber-300 underline"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Back to Visual Builder
            </Link>
          </div>
        </div>
      )}

      {/* Editorial Hero Header */}
      <header className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 transition-colors hover:text-[#b6f04a]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{lang === 'ar' ? 'العودة إلى المشاريع' : 'Back to All Projects'}</span>
          </Link>

          <Link
            href={`/dashboard/projects/${project.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit in Builder</span>
          </Link>
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-full border border-[#b6f04a]/40 bg-[#b6f04a]/12 px-3.5 py-1 font-semibold text-[#b6f04a]">
              {categoryLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-zinc-300">
              <Calendar className="h-3.5 w-3.5" />
              {project.year}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-zinc-300">
              <Layers className="h-3.5 w-3.5" />
              {project.industry}
            </span>
            {project.hasInteractiveDemo && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#b6f04a] px-3 py-1 font-mono font-bold text-[#0a0c0a]">
                <Globe className="h-3.5 w-3.5" />
                INTERACTIVE DEMO
              </span>
            )}
          </div>

          <h1 className="max-w-4xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {title}
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            {summary}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {(project.technologies || []).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-zinc-200"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Cover Visual */}
        {project.coverImage && (
          <div className="mt-10 overflow-hidden rounded-[2rem] border border-white/12 bg-[#101410] shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.coverImage}
              alt={title}
              className="max-h-[540px] w-full object-cover"
            />
          </div>
        )}
      </header>

      {/* Main Content + Optional Sticky Chapter TOC */}
      <div className="mx-auto mt-14 max-w-6xl px-5 sm:px-8">
        <div className={chapters.length > 0 ? 'grid gap-10 lg:grid-cols-12' : ''}>
          {chapters.length > 0 && (
            <aside className="lg:col-span-3">
              <nav
                aria-label="Project chapters"
                className="sticky top-28 space-y-2 rounded-2xl border border-white/10 bg-[#101410]/90 p-5 backdrop-blur-md"
              >
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Chapters
                </p>
                <ul className="space-y-1.5">
                  {chapters.map((ch) => (
                    <li key={ch.id}>
                      <a
                        href={`#${ch.id}`}
                        className="block rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-[#b6f04a]"
                      >
                        {ch.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}

          <div className={chapters.length > 0 ? 'space-y-6 lg:col-span-9' : 'space-y-6'}>
            {blocks.map((block) => (
              <BlockRenderer key={block.id} block={block} isEditor={false} />
            ))}
          </div>
        </div>
      </div>

      {/* Previous / Next Project Navigation */}
      {(prevCard || nextCard) && (
        <section className="mx-auto mt-20 max-w-6xl border-t border-white/10 px-5 pt-12 sm:px-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {prevCard ? (
              <Link
                href={`/projects/${prevCard.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-[#101410] p-5 transition-colors hover:border-[#b6f04a]/45"
              >
                <ArrowLeft className="h-5 w-5 shrink-0 text-zinc-400 group-hover:text-[#b6f04a] rtl:rotate-180" />
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-zinc-500">PREVIOUS PROJECT</p>
                  <p className="truncate font-bold text-white group-hover:text-[#b6f04a]">
                    {prevCard.title}
                  </p>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextCard && (
              <Link
                href={`/projects/${nextCard.slug}`}
                className="group flex items-center justify-end gap-4 rounded-2xl border border-white/10 bg-[#101410] p-5 text-end transition-colors hover:border-[#b6f04a]/45"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-zinc-500">NEXT PROJECT</p>
                  <p className="truncate font-bold text-white group-hover:text-[#b6f04a]">
                    {nextCard.title}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-zinc-400 group-hover:text-[#b6f04a] rtl:rotate-180" />
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Related Projects */}
      {relatedCards.length > 0 && (
        <section className="mx-auto mt-16 max-w-6xl px-5 sm:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Related Projects</h2>
            <Link href="/projects" className="text-xs font-semibold text-[#b6f04a] hover:underline">
              View All
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {relatedCards.map((rel) => (
              <Link
                key={rel.id}
                href={`/projects/${rel.slug}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101410] transition-colors hover:border-[#b6f04a]/45"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={rel.image}
                  alt={rel.title}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="flex items-center justify-between gap-2 p-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#b6f04a]">{rel.category}</p>
                    <p className="truncate font-bold text-white">{rel.title}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-[#b6f04a]" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
