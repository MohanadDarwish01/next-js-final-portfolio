'use client';

import { CheckCircle2 } from 'lucide-react';

export function NarrativeBlock({ ui = {}, content = {} }) {
    const {
        layout = 'two-col',     // 'single' | 'two-col' | 'sidebar'
        showIndexNumbers = true,
        showBullets = true,
        showDividers = true,
        surface = 'minimal',    // 'minimal' | 'cards'
    } = ui;

    const { eyebrow, heading, sections = [] } = content;

    if (sections.length === 0) return null;

    const sectionCardClass =
        surface === 'cards'
            ? 'rounded-2xl border border-white/10 bg-[#101410]/90 p-6 sm:p-7'
            : showDividers
                ? 'border-t border-white/10 pt-6'
                : '';

    const SectionItems = (
        <div
            className={
                layout === 'two-col'
                    ? 'grid grid-cols-1 gap-8 md:grid-cols-2'
                    : 'flex flex-col gap-8'
            }
        >
            {sections.map((section, idx) => (
                <article
                    key={`${section.heading}-${idx}`}
                    className={sectionCardClass}
                >
                    <div className="flex items-start gap-3">
                        {showIndexNumbers && (
                            <span className="mt-0.5 font-mono text-xs font-bold text-[#b6f04a] tabular-nums">
                                {String(idx + 1).padStart(2, '0')}
                            </span>
                        )}
                        <div className="min-w-0 flex-1">
                            {section.heading && (
                                <h3 className="text-lg font-bold text-white sm:text-xl">
                                    {section.heading}
                                </h3>
                            )}
                            {section.body && (
                                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                                    {section.body}
                                </p>
                            )}

                            {showBullets &&
                                Array.isArray(section.bullets) &&
                                section.bullets.length > 0 && (
                                    <ul className="mt-4 space-y-2">
                                        {section.bullets.map((bullet, bIdx) => (
                                            <li
                                                key={`${bullet}-${bIdx}`}
                                                className="flex items-start gap-2.5 text-xs text-zinc-300 sm:text-sm"
                                            >
                                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#b6f04a]" />
                                                <span>{bullet}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {layout === 'sidebar' ? (
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
                        {eyebrow && (
                            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                                {eyebrow}
                            </p>
                        )}
                        {heading && (
                            <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-4xl">
                                {heading}
                            </h2>
                        )}
                    </div>
                    <div className="lg:col-span-8">{SectionItems}</div>
                </div>
            ) : (
                <div>
                    {(eyebrow || heading) && (
                        <div className="mb-8 max-w-2xl">
                            {eyebrow && (
                                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                                    {eyebrow}
                                </p>
                            )}
                            {heading && (
                                <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-4xl">
                                    {heading}
                                </h2>
                            )}
                        </div>
                    )}
                    {SectionItems}
                </div>
            )}
        </section>
    );
}

export default NarrativeBlock;
