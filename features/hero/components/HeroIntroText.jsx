'use client';

import { ChevronDown } from 'lucide-react';

const LEVEL_STYLES = {
  faint: 'text-white/20',
  muted: 'text-white/45',
  active: 'text-white font-semibold',
};

export default function HeroIntroText({
  content,
  introRef,
  progressTextRef,
  progressBarRef,
  onScrollExplore,
}) {
  const {
    topPrefix,
    topHighlight,
    mainWord,
    bottomAccent,
    verticalList = [],
    scrollExplore = 'SCROLL TO EXPLORE',
  } = content;

  return (
    <>
      <div
        ref={introRef}
        className="pointer-events-none absolute inset-0 z-20 select-none overflow-hidden"
      >
        {/* Subtle top vignette for readability on all screen sizes */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#0a0c0a]/85 via-[#0a0c0a]/45 to-transparent"
        />

        {/* 1. Primary Block: Start side (Left in LTR, Right in RTL) */}
        <div className="absolute inset-x-[5%] !top-[calc(50%-100px)] flex flex-col items-start sm:top-[116px]">
          {/* Line 1: Prefix + Highlight Box */}
          <div className="intro-exit-item flex  items-center gap-[0.45em]">
            <span className="text-[clamp(1.1rem,3.2vw,3.25rem)] font-extrabold leading-none tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] rtl:text-[clamp(1.05rem,2.5vw,2.4rem)] rtl:tracking-normal">
              {topPrefix}
            </span>
            <span className="inline-block rounded-[2px] bg-[#b6f04a] px-[0.34em] py-[0.12em] text-[clamp(1.1rem,3.2vw,3.25rem)] font-black leading-none tracking-tight text-[#0a0c0a] shadow-[0_0_20px_rgba(182,240,74,0.28)] rtl:text-[clamp(1.05rem,2.5vw,2.4rem)] rtl:tracking-normal">
              {topHighlight}
            </span>
          </div>

          {/* Line 2: Main Gradient Word */}
          <div className="intro-exit-item -mt-[0.06em] rtl:mt-1">
            <span className="block bg-gradient-to-r from-white via-white to-white/55 bg-clip-text -my-[0.12em] py-[0.12em] text-[clamp(2.5rem,7.8vw,8rem)] font-black leading-[0.95] tracking-[-0.05em] text-transparent drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] rtl:bg-gradient-to-l rtl:-mb-[0.18em] rtl:pb-[0.34em] rtl:pt-[0.08em] rtl:leading-[1.2] rtl:tracking-normal">
              {mainWord}
            </span>
          </div>

          {/* Line 3: Accent Word */}
          <div className="intro-exit-item -mt-[0.14em] self-start pe-[2%] rtl:-mt-[0.05em]">
            <span className="block text-[clamp(1.75rem,5.2vw,5.25rem)] font-black leading-[0.92] tracking-[-0.04em] text-[#b6f04a] drop-shadow-[0_0_24px_rgba(182,240,74,0.25)] rtl:text-[clamp(1.45rem,4vw,3.8rem)] rtl:leading-[1.15] rtl:tracking-normal">
              {bottomAccent}
            </span>
          </div>
        </div>

        {/* 2. Secondary Block: Skill List */}
        <div className="absolute end-[5%] !top-[calc(50%-100px)] flex max-w-[44%] flex-col items-end gap-[clamp(0.28rem,0.9vh,0.65rem)] sm:top-[120px]">
          {verticalList.map((item, index) => {
            const isActive = item.level === 'active';
            return (
              <div
                key={index}
                className="intro-exit-item flex flex-row-reverse items-center gap-[clamp(0.35rem,0.8vw,0.75rem)]"
              >
                <span
                  className={`w-[3px] shrink-0 rounded-full transition-all ${isActive
                    ? 'h-[clamp(0.85rem,1.4vw,1.35rem)] bg-[#b6f04a] shadow-[0_0_8px_#b6f04a]'
                    : 'h-[0.75rem] bg-white/15'
                    }`}
                />
                <span
                  className={`whitespace-nowrap text-[clamp(0.6rem,1.15vw,1.125rem)] uppercase tracking-[0.12em] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] rtl:tracking-normal ${LEVEL_STYLES[item.level]}`}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* 3. Interactive Scroll CTA */}
        <div className="intro-exit-item absolute inset-x-0 bottom-[6%] flex flex-col items-center justify-center">
          <button
            type="button"
            onClick={onScrollExplore}
            aria-label={scrollExplore}
            className="group pointer-events-auto flex cursor-pointer flex-col items-center gap-[clamp(0.4rem,1.1vh,0.8rem)] rounded-2xl px-[4%] py-[1%] transition-transform duration-300 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b6f04a]/60"
          >
            <div className="flex items-center gap-[clamp(0.6rem,1.5vw,1.1rem)]">
              <div className="flex items-center gap-0.5 text-[#b6f04a]/75 transition-transform duration-300 group-hover:translate-y-1">
                <ChevronDown className="h-[clamp(0.85rem,1.2vw,1.1rem)] w-[clamp(0.85rem,1.2vw,1.1rem)] animate-bounce [animation-delay:0ms]" />
                <ChevronDown className="h-[clamp(0.85rem,1.2vw,1.1rem)] w-[clamp(0.85rem,1.2vw,1.1rem)] animate-bounce [animation-delay:150ms]" />
              </div>

              <div className="relative flex h-[clamp(2.1rem,4.5vh,2.85rem)] w-[clamp(1.35rem,2.2vw,1.8rem)] justify-center rounded-full border-2 border-[#b6f04a] bg-black/45 shadow-[0_0_20px_rgba(182,240,74,0.3)] backdrop-blur-sm transition-shadow group-hover:shadow-[0_0_28px_rgba(182,240,74,0.55)]">
                <span className="animate-scroll-wheel mt-[22%] h-[24%] w-[16%] rounded-full bg-[#b6f04a]" />
              </div>

              <div className="flex items-center gap-0.5 text-[#b6f04a]/75 transition-transform duration-300 group-hover:translate-y-1">
                <ChevronDown className="h-[clamp(0.85rem,1.2vw,1.1rem)] w-[clamp(0.85rem,1.2vw,1.1rem)] animate-bounce [animation-delay:150ms]" />
                <ChevronDown className="h-[clamp(0.85rem,1.2vw,1.1rem)] w-[clamp(0.85rem,1.2vw,1.1rem)] animate-bounce [animation-delay:0ms]" />
              </div>
            </div>

            <span className="font-mono text-[clamp(0.65rem,1vw,0.875rem)] font-semibold tracking-[0.26em] text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] transition-colors group-hover:text-[#b6f04a] rtl:font-sans rtl:tracking-normal">
              {scrollExplore}
            </span>
          </button>
        </div>
      </div>




      {/* 4. Bottom Progress Bar (fills left-to-right in LTR, right-to-left in RTL) */}
      {/* <div className="pointer-events-none absolute bottom-[2.2%] left-1/2 z-20 flex w-[80%] max-w-[18rem] -translate-x-1/2 items-center justify-center gap-[4%] font-mono text-[clamp(0.58rem,0.8vw,0.7rem)] tracking-[0.2em] text-zinc-400">
        <span
          ref={progressTextRef}
          dir="ltr"
          className="shrink-0 tabular-nums text-[#b6f04a]/90"
        >
          00% // SEQ
        </span>
        <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/15">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-[#b6f04a] rtl:origin-right"
          />
        </div>
      </div> */}
    </>
  );
}