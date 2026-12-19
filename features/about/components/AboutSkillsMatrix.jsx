'use client';

import SectionScrollReveal from '@/components/common/SectionScrollReveal';

export function AboutSkillsMatrix({ title, skills }) {
    return (
        <div className="border-t border-white/10 px-6 py-12 sm:px-12 lg:col-span-6 lg:border-t-0">
            <h2 className="mb-8 font-mono text-xs font-medium uppercase tracking-widest text-zinc-400 rtl:font-sans rtl:text-sm rtl:tracking-normal">
                {title}
            </h2>

            <SectionScrollReveal
                animateChildren
                preset="scale-in"
                stagger={0.08}
                start="top 86%"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
                {skills.map((skill) => (
                    <div
                        key={skill.id}
                        className="rounded-lg border border-white/10 bg-white/[0.02] p-5 transition hover:border-[#a9f542]/30"
                    >
                        <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-200 rtl:font-sans rtl:text-xs rtl:tracking-normal">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#a9f542]" />
                            {skill.category}
                        </div>
                        <p className="text-xs leading-relaxed text-zinc-400">
                            {skill.items}
                        </p>
                    </div>
                ))}
            </SectionScrollReveal>
        </div>
    );
}
