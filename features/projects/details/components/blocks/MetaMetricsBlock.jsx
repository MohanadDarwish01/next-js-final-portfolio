'use client';

const COLS_MAP = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-3',
    4: 'sm:grid-cols-2 lg:grid-cols-4',
};

export function MetaMetricsBlock({ ui = {}, content = {}, isRtl = false }) {
    const {
        columns = 4,            // 2 | 3 | 4
        showDividers = true,
        showMeta = true,
        showStats = true,
        highlightColor = 'lime', // 'lime' | 'white'
        surface = 'card',        // 'card' | 'minimal'
    } = ui;

    const {
        client,
        role,
        timeline,
        location,
        metaItems = [],
        stats = [],
    } = content;

    // Allow either explicit `metaItems` array or quick shorthand fields
    const resolvedMeta =
        metaItems.length > 0
            ? metaItems
            : [
                client && { label: isRtl ? 'العميل' : 'Client', value: client },
                role && { label: isRtl ? 'الدور' : 'Role', value: role },
                timeline && { label: isRtl ? 'المدة' : 'Timeline', value: timeline },
                location && { label: isRtl ? 'الموقع' : 'Location', value: location },
            ].filter(Boolean);

    const gridCols = COLS_MAP[columns] || COLS_MAP[4];
    const statColor = highlightColor === 'lime' ? 'text-[#b6f04a]' : 'text-white';
    const wrapperClass =
        surface === 'card'
            ? 'rounded-3xl border border-white/10 bg-[#101410]/90 p-6 sm:p-8'
            : 'border-y border-white/10 py-8';

    if ((!showMeta || resolvedMeta.length === 0) && (!showStats || stats.length === 0)) {
        return null;
    }

    return (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className={wrapperClass}>
                {/* Project Metadata Row */}
                {showMeta && resolvedMeta.length > 0 && (
                    <div className={`grid grid-cols-1 gap-6 ${gridCols}`}>
                        {resolvedMeta.map((item, idx) => (
                            <div
                                key={`${item.label}-${idx}`}
                                className={
                                    showDividers && idx > 0
                                        ? 'sm:border-s sm:border-white/10 sm:ps-6'
                                        : ''
                                }
                            >
                                <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-zinc-500 uppercase rtl:font-sans rtl:tracking-normal">
                                    {item.label}
                                </p>
                                <p className="mt-1.5 text-sm font-semibold text-white">
                                    {item.value}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Divider between Meta & KPIs */}
                {showMeta && resolvedMeta.length > 0 && showStats && stats.length > 0 && (
                    <div className="my-7 h-px w-full bg-white/10" />
                )}

                {/* KPI Stats Row */}
                {showStats && stats.length > 0 && (
                    <div className={`grid grid-cols-1 gap-6 ${gridCols}`}>
                        {stats.map((stat, idx) => (
                            <div
                                key={`${stat.label}-${idx}`}
                                className={
                                    showDividers && idx > 0
                                        ? 'sm:border-s sm:border-white/10 sm:ps-6'
                                        : ''
                                }
                            >
                                <p
                                    className={`font-mono text-3xl font-black tracking-tight tabular-nums sm:text-4xl ${statColor}`}
                                >
                                    {stat.value}
                                </p>
                                <p className="mt-1.5 text-xs text-zinc-400">
                                    {stat.label}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default MetaMetricsBlock;
