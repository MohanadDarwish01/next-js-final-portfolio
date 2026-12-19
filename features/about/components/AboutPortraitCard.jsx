'use client';

import Image from 'next/image';

export function AboutPortraitCard({ portrait }) {
    return (
        <div className="relative mx-auto w-full max-w-full">
            {/* Crosshair corner marks */}
            <span className="pointer-events-none absolute rounded-4xl -top-2 -left-2 h-4 w-4 border-t border-l border-white/40" />
            <span className="pointer-events-none absolute rounded-4xl -top-2 -right-2 h-4 w-4 border-t border-r border-white/40" />
            <span className="pointer-events-none absolute rounded-4xl -bottom-2 -left-2 h-4 w-4 border-b border-l border-white/40" />
            <span className="pointer-events-none absolute rounded-4xl -bottom-2 -right-2 h-4 w-4 border-b border-r border-white/40" />

            <div className="relative aspect-[4/5] overflow-hidden border rounded-4xl border-white/15 bg-[#121612]">
                <Image
                    src={portrait.src}
                    alt={portrait.alt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 440px"
                    className="object-cover object-top"
                />


                {/* Subtle dark vignette at bottom */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0d0a]/60 via-transparent to-transparent" />


            </div>
        </div>
    );
}

export default AboutPortraitCard;
