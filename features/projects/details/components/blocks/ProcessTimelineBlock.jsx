'use client';

export function ProcessTimelineBlock({ ui = {}, content = {} }) {
    const {
        layout = 'horizontal', // 'horizontal' | 'vertical'
        showDuration = true,
        showDeliverables = true,
    } = ui;

    const { eyebrow, heading, steps = [] } = content;
    if (!Array.isArray(steps) || steps.length === 0) return null;

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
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

            <div
                className={
                    layout === 'horizontal'
                        ? 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4'
                        : 'flex flex-col gap-5'
                }
            >
                {steps.map((step, idx) => (
                    <article
                        key={`${step.title}-${idx}`}
                        className="relative flex flex-col rounded-2xl border border-white/10 bg-[#101410]/90 p-5 transition-colors hover:border-[#b6f04a]/40"
                    >
                        <div className="mb-4 flex items-center justify-between gap-2">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#b6f04a]/30 bg-[#b6f04a]/10 font-mono text-xs font-bold text-[#b6f04a] tabular-nums">
                                {String(idx + 1).padStart(2, '0')}
                            </span>
                            {showDuration && step.duration && (
                                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                                    {step.duration}
                                </span>
                            )}
                        </div>

                        <h3 className="text-base font-bold text-white">{step.title}</h3>
                        {step.description && (
                            <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                                {step.description}
                            </p>
                        )}

                        {showDeliverables && Array.isArray(step.deliverables) && step.deliverables.length > 0 && (
                            <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                                {step.deliverables.map((item) => (
                                    <li
                                        key={item}
                                        className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-300"
                                    >
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
}

export default ProcessTimelineBlock;
