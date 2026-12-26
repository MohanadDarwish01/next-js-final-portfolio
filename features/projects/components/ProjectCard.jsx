'use client';

import Link from 'next/link';
import { ArrowUpRight, Globe } from 'lucide-react';

export function ProjectCard({ project, viewMode = 'grid', isRtl = false }) {
    const isList = viewMode === 'list';
    const coverSrc = project?.cover || project?.image || project?.coverImage;
    const hasLiveDemo = Boolean(project?.liveDemo || project?.liveUrl);

    return (
        <Link
            href={`/projects/${project.slug}`}
            className={`group relative flex overflow-hidden rounded-2xl border border-white/10 bg-[#101410]/90 transition-all duration-300 hover:border-[#b6f04a]/50 hover:shadow-[0_16px_40px_-20px_rgba(182,240,74,0.3)] ${isList ? 'flex-row items-stretch' : 'flex-col'
                }`}
        >
            {/* Cover Frame */}
            <div
                className={`relative overflow-hidden bg-[#0b0d0a] ${isList
                        ? 'w-28 shrink-0 sm:w-56 md:w-72'
                        : 'aspect-[16/10] w-full'
                    }`}
            >
                {coverSrc && (
                    <img
                        src={coverSrc}
                        alt={project.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                )}

                {hasLiveDemo && (
                    <span
                        className={`absolute end-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#b6f04a] font-mono font-bold text-[#0a0c0a] shadow-md sm:end-3 sm:top-3 ${isList
                                ? 'px-1.5 py-0.5 text-[8px] sm:px-2.5 sm:py-1 sm:text-[10px]'
                                : 'px-3 py-1 text-[10px]'
                            }`}
                    >
                        <Globe className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                        <span className={isList ? 'hidden sm:inline' : ''}>LIVE DEMO</span>
                    </span>
                )}
            </div>

            {/* Body */}
            <div
                className={`flex min-w-0 flex-1 flex-col justify-between ${isList ? 'p-3.5 sm:p-5' : 'p-5'
                    }`}
            >
                <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                        <span className="truncate font-medium text-[#b6f04a]">
                            {project.categoryLabel}
                        </span>
                        <span className="shrink-0 font-mono text-zinc-500 tabular-nums">
                            {project.year}
                        </span>
                    </div>

                    <h3
                        className={`font-bold text-white transition-colors group-hover:text-[#b6f04a] ${isList
                                ? 'mt-1 line-clamp-1 text-sm sm:mt-2 sm:text-lg'
                                : 'mt-2.5 text-lg'
                            }`}
                    >
                        {project.title}
                    </h3>

                    <p
                        className={`leading-relaxed text-zinc-400 ${isList
                                ? 'mt-1 line-clamp-2 text-[11px] sm:mt-2 sm:text-xs'
                                : 'mt-2 line-clamp-2 text-xs'
                            }`}
                    >
                        {project.summary}
                    </p>
                </div>

                <div
                    className={`flex items-end justify-between gap-2 ${isList ? 'mt-2.5 pt-1 sm:mt-5 sm:pt-2' : 'mt-5 pt-2'
                        }`}
                >
                    <div className="flex min-w-0 flex-wrap gap-1.5">
                        {(project.tags ?? []).slice(0, isList ? 2 : 3).map((tag) => (
                            <span
                                key={tag}
                                className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-zinc-300 sm:px-2.5 sm:py-1 sm:text-[11px]"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>

                    <span
                        className={`flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-zinc-300 transition-all group-hover:border-[#b6f04a] group-hover:bg-[#b6f04a] group-hover:text-[#0a0c0a] ${isList ? 'h-7 w-7 sm:h-9 sm:w-9' : 'h-9 w-9'
                            }`}
                    >
                        <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100 sm:h-4 sm:w-4" />
                    </span>
                </div>
            </div>
        </Link>
    );
}

export default ProjectCard;
