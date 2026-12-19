export function AboutTimelineItem({ item }) {
    return (
        <div className="relative flex gap-4 pb-8 last:pb-0">
            {/* Vertical line + glowing lime dot */}
            <div className="flex flex-col items-center">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#a9f542] shadow-[0_0_10px_#a9f542]" />
                <span className="mt-2 h-full w-px bg-white/10" />
            </div>

            <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-white">{item.role}</h3>
                    <span className="font-mono text-xs text-zinc-400">{item.period}</span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-400">{item.description}</p>
            </div>
        </div>
    );
}
