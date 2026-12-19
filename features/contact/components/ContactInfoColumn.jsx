'use client';

import { ArrowRight, Mail, MessageSquare, Phone } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import SectionHeader from '@/components/ui/SectionHeader';
import SectionScrollReveal from '@/components/common/SectionScrollReveal';

const CHANNEL_ICONS = {
    mail: Mail,
    phone: Phone,
    github: FaGithub,
    linkedin: FaLinkedin,
};

export function ContactInfoColumn({ data, isRtl = false }) {
    return (
        <div className="flex flex-col justify-between gap-12 px-6 py-14 sm:px-12 lg:col-span-6 ">
            <div className="space-y-6">
                <SectionHeader
                    eyebrow={data.eyebrow}
                    heading={data.heading}
                    headingAccent={data.headingAccent}
                    subtitle={data.subtitle}
                    // icon={MessageSquare}
                    theme="lime"
                    layout="start"
                    className="mb-0 lg:mb-0"
                />

                <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 mt-4 text-xs text-zinc-200 backdrop-blur-sm">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#a9f542] shadow-[0_0_8px_#a9f542]" />
                    <span>{data.availability}</span>
                </div>
            </div>

            {/* Direct Channels */}
            <SectionScrollReveal
                animateChildren
                preset="slide-start"
                stagger={0.07}
                start="top 88%"
                className="space-y-4"
            >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-white rtl:font-sans rtl:tracking-normal">
                        {data.channelsHeading}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">
                        {data.channelsTag}
                    </span>
                </div>

                <div className="divide-y divide-white/10">
                    {data.channels.map((channel) => {
                        const Icon = CHANNEL_ICONS[channel.icon] || Mail;
                        return (
                            <a
                                key={channel.id}
                                href={channel.href}
                                target={channel.href.startsWith('http') ? '_blank' : undefined}
                                rel={
                                    channel.href.startsWith('http')
                                        ? 'noopener noreferrer'
                                        : undefined
                                }
                                className="group grid grid-cols-12 items-center gap-3 py-4 transition-colors hover:bg-white/[0.02]"
                            >
                                <div className="col-span-5 flex items-center gap-3 text-sm font-medium text-white sm:col-span-4">
                                    <Icon className="h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-[#a9f542]" />
                                    <span className="truncate">{channel.label}</span>
                                </div>

                                <div
                                    dir="ltr"
                                    className="col-span-6 truncate text-xs text-zinc-300 sm:col-span-4 sm:text-start"
                                >
                                    {channel.value}
                                </div>

                                <div className="hidden truncate text-xs text-zinc-500 sm:col-span-3 sm:block">
                                    {channel.note}
                                </div>

                                <div className="col-span-1 flex justify-end text-[#a9f542]">
                                    <ArrowRight
                                        className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 ${isRtl ? 'rotate-180 group-hover:-translate-x-1' : ''
                                            }`}
                                    />
                                </div>
                            </a>
                        );
                    })}
                </div>
            </SectionScrollReveal>
        </div>
    );
}
