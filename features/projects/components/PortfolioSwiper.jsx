'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import CenteredCarousel from '@/components/common/CenteredCarousel';
import ProjectCard from './ProjectCard';
import { useEffect } from 'react';


export default function PortfolioSwiper({
  items = [],
  lang = 'en',
  allProjectsLabel,
  allProjectsHref = '/projects',
}) {
  if (!items.length) return null;

  const allProjectsButton = allProjectsLabel ? (
    <Link
      href={allProjectsHref}
      className="group/all ms-1 inline-flex items-center gap-2 rounded-full bg-[#b6f04a] px-5 py-2.5 font-mono text-xs font-extrabold tracking-[0.06em] text-[#0a0c0a] shadow-[0_0_26px_-4px_rgba(182,240,74,0.85)] transition-all duration-200 hover:scale-[1.03] hover:bg-[#c8f76c] active:scale-[0.98] rtl:font-sans rtl:tracking-normal"
    >
      <span>{allProjectsLabel}</span>
      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/all:translate-x-0.5 group-hover/all:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover/all:-translate-x-0.5" />
    </Link>
  ) : null;

  return (
    <CenteredCarousel
      items={items}
      lang={lang}
      topRightAction={allProjectsButton}
      renderItem={(project, { index, isActive, goToSlide }) => (
        <ProjectCard
          project={project}
          index={index}
          isActive={isActive}
          onSelect={goToSlide}
        />
      )}
    />
  );
}