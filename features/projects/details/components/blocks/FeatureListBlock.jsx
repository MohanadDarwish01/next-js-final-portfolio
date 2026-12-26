'use client';

import {
    CheckCircle2,
    Cpu,
    Gauge,
    Globe,
    Layers,
    Lock,
    Rocket,
    ShieldCheck,
    Sparkles,
    Zap,
} from 'lucide-react';

const ICON_MAP = {
    check: CheckCircle2,
    cpu: Cpu,
    gauge: Gauge,
    globe: Globe,
    layers: Layers,
    lock: Lock,
    rocket: Rocket,
    shield: ShieldCheck,
    sparkles: Sparkles,
    zap: Zap,
};

const COLS_MAP = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
};

export function FeatureListBlock({ ui = {}, content = {} }) {
    const {
        layout = 'grid',        // 'grid' | 'list'
        columns = 3,            // 2 | 3 (used when layout === 'grid')
        showIcons = true,
        showIndexNumbers = false,
        surface = 'cards',      // 'cards' | 'minimal'
    } = ui;

    const { eyebrow, heading, items = [] } = content;

    if (!Array.isArray(items) || items.length === 0) return null;

    const gridCols = COLS_MAP[columns] || COLS_MAP[3];

    const containerClass =
        layout === 'grid'
            ? `grid grid-cols-1 gap-5 ${gridCols}`
            : 'flex flex-col gap-4';

    const itemCardClass =
        surface === 'cards'
            ? 'rounded-2xl border border-white/10 bg-[#101410]/90 p-5 transition-colors hover:border-[#b6f04a]/40 sm:p-6'
            : 'border-t border-white/10 pt-5';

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

            <div className={containerClass}>
                {items.map((item, idx) => {
                    const Icon = ICON_MAP[item.icon] || CheckCircle2;
                    return (
                        <article
                            key={`${item.title}-${idx}`}
                            className={`flex gap-4 ${layout === 'list' ? 'items-start' : 'flex-col'
                                } ${itemCardClass}`}
                        >
                            {showIcons && (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#b6f04a]/30 bg-[#b6f04a]/10 text-[#b6f04a]">
                                    <Icon className="h-5 w-5" />
                                </div>
                            )}

                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2.5">
                                    {showIndexNumbers && (
                                        <span className="font-mono text-xs font-bold text-[#b6f04a] tabular-nums">
                                            {String(idx + 1).padStart(2, '0')}
                                        </span>
                                    )}
                                    <h3 className="text-base font-bold text-white">
                                        {item.title}
                                    </h3>
                                </div>

                                {item.description && (
                                    <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                                        {item.description}
                                    </p>
                                )}
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}

export default FeatureListBlock;
