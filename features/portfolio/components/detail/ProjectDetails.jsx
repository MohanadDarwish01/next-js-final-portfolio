'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, FileWarning } from 'lucide-react';
import { PORTFOLIO_I18N } from '../../data/portfolio.i18n';
import { getProjectBySlug } from '../../lib/portfolio.adapter';
import BrandingDetails from '../templates/BrandingDetails';
import CaseStudyDetails from '../templates/CaseStudyDetails';
import PhotoshootDetails from '../templates/PhotoshootDetails';
import SocialMediaDetails from '../templates/SocialMediaDetails';
import WebMotionDetails from '../templates/WebMotionDetails';

const TEMPLATE_MAP = {
  'case-study': CaseStudyDetails,
  photoshoot: PhotoshootDetails,
  'social-media': SocialMediaDetails,
  branding: BrandingDetails,
  'web-motion': WebMotionDetails,
};

export default function ProjectDetails({ slug, initialLang = 'en' }) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';
  const isRtl = lang === 'ar';
  const copy = PORTFOLIO_I18N[lang]?.detail || PORTFOLIO_I18N.en.detail;

  const resolved = useMemo(() => getProjectBySlug(slug, lang), [slug, lang]);

  return (
    <main
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative min-h-screen overflow-x-clip bg-[var(--color-bg-page)] pb-24 pt-28 text-[var(--color-text-primary)] sm:pt-32"
    >
      {/* Subtle Square Grid Background */}
      <div
        dir="ltr"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_80%)]"
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(182, 240, 74, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(182, 240, 74, 0.05) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
      </div>

      {/* Soft top radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-16 z-0 h-72 w-[640px] -translate-x-1/2 rounded-full opacity-12 blur-[110px]"
        style={{
          background: 'radial-gradient(circle, #b6f04a 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10">
        {resolved ? (
          (() => {
            const Template =
              TEMPLATE_MAP[resolved.project.type] || CaseStudyDetails;
            return (
              <Template
                project={resolved.project}
                previousProject={resolved.previousProject}
                nextProject={resolved.nextProject}
                copy={copy}
                isRtl={isRtl}
              />
            );
          })()
        ) : (
          <div className="mx-auto max-w-2xl px-5 py-20 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#b6f04a]/30 bg-[#b6f04a]/10 text-[#b6f04a]">
              <FileWarning className="h-7 w-7" />
            </div>
            <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#b6f04a]">
              {copy.notFoundEyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">
              {copy.notFoundTitle}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              {copy.notFoundSubtitle}
            </p>
            <Link
              href="/projects"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#b6f04a] px-6 py-3 text-xs font-extrabold text-[#0a0c0a] transition-transform hover:scale-105"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              <span>{copy.returnToArchive}</span>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
