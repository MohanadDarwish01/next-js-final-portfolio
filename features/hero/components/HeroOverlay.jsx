'use client';

import { forwardRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Typewriter } from 'react-simple-typewriter';
import HeroSocials from './HeroSocials';

const HeroOverlay = forwardRef(function HeroOverlay(
  { content, langKey, socialsStatus },
  ref
) {
  return (
    /* No dir lock: lg:justify-end places content on the right in LTR and left in RTL */
    <div
      ref={ref}
      className="pointer-events-none invisible absolute inset-0 z-20 flex h-full w-full translate-y-8 items-end justify-center px-[5%] pb-[10%] opacity-0 lg:items-center lg:justify-end lg:px-[6%] lg:pb-0"
    >
      {/* Mobile/tablet readability gradient */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#0a0c0a] via-[#0a0c0a]/85 to-transparent lg:hidden" />

      <div className="pointer-events-auto relative z-10 w-full max-w-[34rem] space-y-[clamp(0.85rem,2.2vh,1.5rem)] text-start lg:w-[45%] lg:max-w-[36rem]">
        {/* 1. Availability */}
        <div className="inline-flex items-center gap-[0.55em] rounded-full border border-[#b6f04a]/30 bg-[#b6f04a]/10 px-[clamp(0.75rem,1.1vw,1rem)] py-[clamp(0.28rem,0.5vh,0.4rem)] backdrop-blur-md">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b6f04a] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#b6f04a]" />
          </span>
          <span className="text-[clamp(0.65rem,0.8vw,0.75rem)] font-medium tracking-wider text-[#b6f04a] rtl:tracking-normal">
            {content.availability}
          </span>
        </div>

        {/* 2. Dynamic Typewriter Heading (Position on new line) */}
        <h1 className="max-w-2xl text-[clamp(1.65rem,3.4vw,2.75rem)] font-semibold leading-[1.4] text-white">
          <span className="block">{content.typewriterPrefix}</span>
          <span className="block min-h-[1.4em] text-[#b6f04a]">
            <Typewriter
              key={langKey}
              words={content.typewriterWords}
              loop={0}
              cursor
              cursorStyle="|"
              typeSpeed={45}
              deleteSpeed={30}
              delaySpeed={1500}
            />
          </span>
        </h1>

        {/* 3. CTAs */}
        <div className="flex flex-wrap items-center gap-[clamp(0.6rem,1.1vw,0.9rem)] pt-[0.5%]">
          <a
            href={content.primaryCta.href}
            className="inline-flex items-center gap-[0.5em] rounded-full bg-[#b6f04a] px-[clamp(1.1rem,1.8vw,1.5rem)] py-[clamp(0.6rem,1.1vh,0.75rem)] text-[clamp(0.68rem,0.82vw,0.78rem)] font-bold tracking-wider text-black transition-transform hover:scale-[1.03] active:scale-[0.98] rtl:tracking-normal"
          >
            {content.primaryCta.label}
            <ArrowUpRight className="h-[1.25em] w-[1.25em] rtl:-scale-x-100" />
          </a>

          <a
            href={content.secondaryCta.href}
            className="inline-flex items-center gap-[0.5em] rounded-full border border-white/25 bg-black/40 px-[clamp(1.1rem,1.8vw,1.5rem)] py-[clamp(0.6rem,1.1vh,0.75rem)] text-[clamp(0.68rem,0.82vw,0.78rem)] font-bold tracking-wider text-white backdrop-blur-md transition-colors hover:border-[#b6f04a] hover:text-[#b6f04a] rtl:tracking-normal"
          >
            {content.secondaryCta.label}
          </a>
        </div>

        {/* 4. Socials */}
        <HeroSocials
          socials={content.socials}
          status={socialsStatus}
          className="pt-[1%]"
        />
      </div>
    </div>
  );
});

export default HeroOverlay;