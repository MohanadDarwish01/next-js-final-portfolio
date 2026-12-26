'use client';

const COLS_MAP = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'sm:grid-cols-2 lg:grid-cols-4',
};

export function TechStackBlock({ ui = {}, content = {} }) {
    const {
        variant = 'cards',      // 'cards' | 'pills'
        groupByCategory = true,
        columns = 3,            // 2 | 3 | 4 (used when variant === 'cards')
        showCounts = true,
    } = ui;

    const { eyebrow, heading, groups = [], items = [] } = content;

    const hasGroups = Array.isArray(groups) && groups.length > 0;
    const flatItems = hasGroups
        ? groups.flatMap((g) => g.items || [])
        : Array.isArray(items)
            ? items
            : [];

    if (!hasGroups && flatItems.length === 0) return null;

    const gridCols = COLS_MAP[columns] || COLS_MAP[3];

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

            {groupByCategory && hasGroups ? (
                variant === 'cards' ? (
                    <div className={`grid grid-cols-1 gap-5 ${gridCols}`}>
                        {groups.map((group, idx) => (
                            <div
                                key={`${group.name}-${idx}`}
                                className="rounded-2xl border border-white/10 bg-[#101410]/90 p-5 transition-colors hover:border-[#b6f04a]/40"
                            >
                                <div className="mb-4 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                                    <h3 className="font-mono text-xs font-semibold tracking-[0.12em] text-[#b6f04a] uppercase rtl:font-sans rtl:tracking-normal">
                                        {group.name}
                                    </h3>
                                    {showCounts && (
                                        <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                                            {String(group.items?.length ?? 0).padStart(2, '0')}
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {(group.items || []).map((tech) => (
                                        <span
                                            key={tech}
                                            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-[#b6f04a]/40 hover:text-white"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">
                        {groups.map((group, idx) => (
                            <div
                                key={`${group.name}-${idx}`}
                                className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:gap-6"
                            >
                                <span className="w-40 shrink-0 font-mono text-xs font-semibold text-zinc-400 uppercase rtl:font-sans">
                                    {group.name}
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    {(group.items || []).map((tech) => (
                                        <span
                                            key={tech}
                                            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-200"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ) : (
                <div className="flex flex-wrap gap-2.5">
                    {flatItems.map((tech) => (
                        <span
                            key={tech}
                            className="rounded-full border border-white/10 bg-[#101410]/90 px-4 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                        >
                            {tech}
                        </span>
                    ))}
                </div>
            )}
        </section>
    );
}

export default TechStackBlock;
