'use client';

import { useState } from 'react';
import { ExternalLink, ImageOff } from 'lucide-react';
import { resolveDashboardMediaUrl } from '@/lib/dashboard/media/dashboardMediaUrl';
import { isSafeHttpUrl, resolveLocalizedText } from '../shared/previewUtils';

export default function ProjectPreviewHero({
  state,
  tags = [],
  coverUrl = null,
  theme,
  previewLang = 'en',
}) {
  const [failedUrl, setFailedUrl] = useState(null);

  const title = resolveLocalizedText(state.title, previewLang);
  const categoryLabel = resolveLocalizedText(state.category_label, previewLang);
  const description = resolveLocalizedText(state.description, previewLang);
  const clientName = resolveLocalizedText(state.client_name, previewLang);
  const hasLiveUrl = isSafeHttpUrl(state.live_url);
  const hasGithubUrl = isSafeHttpUrl(state.github_url);
  const resolvedCoverUrl = resolveDashboardMediaUrl(coverUrl);
  const showCover = Boolean(resolvedCoverUrl) && failedUrl !== resolvedCoverUrl;

    return (
        <section
            dir={previewLang === 'ar' ? 'rtl' : 'ltr'}
            className="relative overflow-hidden rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)]"
        >
            {/* Cover Stage */}
            <div className="relative min-h-[260px] w-full overflow-hidden bg-[var(--studio-bg)] @md:min-h-[340px]">
                {showCover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={resolvedCoverUrl}
                        alt={title || ''}
                        onError={() => setFailedUrl(resolvedCoverUrl)}
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-[var(--studio-muted)]">
                        <ImageOff className="h-10 w-10 opacity-30" aria-hidden="true" />
                    </div>
                )}

                {/* Explicit coverOverlay opacity (supports explicit 0) */}
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-black"
                    style={{ opacity: theme.coverOverlay }}
                />

                {/* Always-on bottom readability gradient */}
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
                />

                {/* Hero Copy */}
                <div className="relative z-10 flex min-h-[260px] flex-col justify-end gap-3 p-5 @md:min-h-[340px] @md:p-8">
                    <div className="flex flex-wrap items-center gap-2">
                        {categoryLabel && (
                            <span
                                className="inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider rtl:font-sans rtl:tracking-normal"
                                style={{
                                    backgroundColor: theme.accentColor,
                                    color: theme.accentTextColor,
                                }}
                            >
                                {categoryLabel}
                            </span>
                        )}
                        {state.project_year && (
                            <span
                                dir="ltr"
                                className="rounded-full border border-white/20 bg-black/50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-200"
                            >
                                {state.project_year}
                            </span>
                        )}
                        {clientName && (
                            <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200">
                                {clientName}
                            </span>
                        )}
                    </div>

                    {title && (
                        <h1 className="text-2xl font-black tracking-tight text-white @md:text-4xl">
                            {title}
                        </h1>
                    )}

                    {description && (
                        <p className="max-w-2xl text-sm leading-relaxed text-zinc-200">
                            {description}
                        </p>
                    )}

                    {(tags.length > 0 || hasLiveUrl || hasGithubUrl) && (
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {tags.map((tag, idx) => (
                                    <span
                                        key={`${tag}-${idx}`}
                                        className="rounded-md border border-white/15 bg-black/45 px-2 py-0.5 font-mono text-[10px] text-zinc-200"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            {(hasLiveUrl || hasGithubUrl) && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {hasLiveUrl && (
                                        <a
                                            href={state.live_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-opacity hover:opacity-90"
                                            style={{
                                                backgroundColor: theme.accentColor,
                                                color: theme.accentTextColor,
                                            }}
                                        >
                                            <span>{previewLang === 'ar' ? 'معاينة حية' : 'Live Demo'}</span>
                                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                        </a>
                                    )}
                                    {hasGithubUrl && (
                                        <a
                                            href={state.github_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/25 bg-black/55 px-3 text-xs font-semibold text-white hover:border-white/45"
                                        >
                                            <span>{previewLang === 'ar' ? 'المصدر' : 'Source Code'}</span>
                                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
