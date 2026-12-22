'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function ProjectNavigation({
  previousProject,
  nextProject,
  previousLabel,
  nextLabel,
  centerText = null,
}) {
  if (!previousProject && !nextProject) return null;

  return (
    <nav
      aria-label="Project navigation"
      className="mt-14 border-t border-white/10 pt-6"
    >
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        {previousProject ? (
          <Link
            href={`/projects/${previousProject.slug}`}
            className="group inline-flex items-center gap-2.5 text-sm text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#b6f04a] rtl:rotate-180 rtl:group-hover:translate-x-0.5" />
            <span className="truncate">
              <span className="text-zinc-500">{previousLabel}: </span>
              <span className="font-semibold text-white group-hover:text-[#b6f04a]">
                {previousProject.title}
              </span>
            </span>
          </Link>
        ) : (
          <span />
        )}

        {centerText && (
          <p className="hidden text-center text-xs text-zinc-500 lg:block">
            {centerText}
          </p>
        )}

        {nextProject ? (
          <Link
            href={`/projects/${nextProject.slug}`}
            className="group inline-flex items-center justify-end gap-2.5 text-sm text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]"
          >
            <span className="truncate text-end">
              <span className="text-zinc-500">{nextLabel}: </span>
              <span className="font-semibold text-white group-hover:text-[#b6f04a]">
                {nextProject.title}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#b6f04a] rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </Link>
        ) : (
          <span />
        )}
      </div>
    </nav>
  );
}
