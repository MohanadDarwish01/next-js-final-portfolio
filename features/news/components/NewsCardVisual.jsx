'use client';

export default function NewsCardVisual({ item }) {
  if (item.image) {
    return (
      <div className="relative h-48 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e0b] sm:h-56">
        <img
          src={item.image}
          alt={item.title}
          draggable={false}
          className="h-full w-full select-none object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121612]/65 via-transparent to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="relative h-48 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e0b] p-3.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:h-56 sm:p-4"
    >
      {/* Internal micro-grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(182,240,74,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(182,240,74,0.06) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Ambient lime spotlight inside preview */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, #b6f04a 0%, transparent 70%)',
        }}
      />

      {/* Main Mockup Window */}
      <div className="relative mx-auto flex h-full w-[86%] flex-col overflow-hidden rounded-xl border border-white/12 bg-[#111511]/90 shadow-2xl backdrop-blur-md">
        {/* Window Chrome */}
        <div className="flex items-center justify-between border-b border-white/8 px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/75" />
            <span className="h-2 w-2 rounded-full bg-amber-300/75" />
            <span className="h-2 w-2 rounded-full bg-[#b6f04a]/80" />
          </div>
          <span className="font-mono text-[9px] tracking-[0.18em] text-white/35">
            {item.visualCode}
          </span>
        </div>

        {/* Center Canvas: Easing Curve + Sequencer Tracks */}
        <div className="relative flex flex-1 flex-col justify-between p-3">
          {/* Top Easing Graph Frame */}
          <div className="mx-auto flex h-16 w-28 items-center justify-center rounded-lg border border-[#b6f04a]/30 bg-[#b6f04a]/[0.05] px-2 shadow-[0_0_24px_-8px_rgba(182,240,74,0.5)]">
            <svg viewBox="0 0 100 44" className="h-full w-full overflow-visible">
              <path
                d={
                  item.visualType === 'tokens'
                    ? 'M4 34 L28 18 L52 26 L76 10 L96 16'
                    : item.visualType === 'motion'
                      ? 'M4 36 C 24 36, 26 8, 50 22 S 78 8, 96 12'
                      : 'M4 34 Q 20 32, 32 20 T 62 24 T 94 10'
                }
                fill="none"
                stroke="#b6f04a"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle
                cx="94"
                cy={item.visualType === 'tokens' ? '16' : '10'}
                r="3.2"
                fill="#e6ffad"
              />
            </svg>
          </div>

          {/* Bottom Timeline Bars */}
          <div className="relative mt-2 space-y-1.5 border-t border-white/8 pt-2">
            {/* Vertical playhead */}
            <span className="absolute -top-1 bottom-0 left-[44%] w-px bg-[#b6f04a]/80">
              <span className="absolute -left-[2.5px] -top-1 h-1.5 w-1.5 rounded-full bg-[#b6f04a]" />
            </span>

            <div className="flex items-center gap-2">
              <span className="h-2 w-12 rounded-sm bg-white/10" />
              <span className="h-2 w-16 rounded-sm border border-[#b6f04a]/45 bg-[#b6f04a]/20" />
            </div>
            <div className="flex items-center gap-2 pl-8">
              <span className="h-2 w-20 rounded-sm border border-[#b6f04a]/35 bg-[#b6f04a]/15" />
              <span className="h-2 w-10 rounded-sm bg-white/10" />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Audio Waveform Chip (Top-Left) */}
      <div className="absolute left-3 top-7 flex h-12 w-24 items-center justify-center gap-[3px] rounded-lg border border-white/12 bg-[#141914]/95 px-2.5 shadow-xl backdrop-blur-md">
        {[35, 70, 50, 95, 60, 85, 40, 100, 65, 45, 75, 30].map((h, idx) => (
          <span
            key={idx}
            className="w-[2px] rounded-full bg-[#b6f04a]"
            style={{ height: `${Math.round(h * 0.28)}px`, opacity: idx % 2 === 0 ? 0.9 : 0.45 }}
          />
        ))}
      </div>

      {/* Floating Code Snippet Card (Bottom-Left) */}
      <div className="absolute bottom-3 left-3 w-28 rounded-lg border border-white/12 bg-[#131713]/95 p-2 shadow-xl backdrop-blur-md">
        <div className="mb-1.5 h-1.5 w-12 rounded-full bg-white/25" />
        <div className="space-y-1">
          <div className="h-1 w-20 rounded-full bg-[#b6f04a]/50" />
          <div className="h-1 w-16 rounded-full bg-white/15" />
          <div className="h-1 w-14 rounded-full bg-white/10" />
        </div>
      </div>

      {/* Floating Responsive Preview Cards (Right) */}
      <div className="absolute right-3 top-5 h-16 w-20 rounded-lg border border-[#b6f04a]/30 bg-[#141a14]/95 p-2 shadow-xl backdrop-blur-md">
        <div className="mb-1.5 h-1.5 w-6 rounded-full bg-[#b6f04a]" />
        <div className="h-8 rounded border border-[#b6f04a]/25 bg-[#b6f04a]/12" />
      </div>

      <div className="absolute bottom-3 right-4 flex gap-1.5">
        <div className="h-12 w-7 rounded-md border border-white/15 bg-[#141814]/95 p-1 shadow-lg">
          <div className="h-4 rounded-sm bg-[#b6f04a]/25" />
          <div className="mt-1 h-1 w-full rounded-full bg-white/20" />
          <div className="mt-0.5 h-1 w-3/4 rounded-full bg-white/12" />
        </div>
        <div className="mt-2 h-10 w-6 rounded-md border border-white/12 bg-[#141814]/95 p-1 shadow-lg">
          <div className="h-3 rounded-sm bg-[#b6f04a]/20" />
          <div className="mt-1 h-1 w-full rounded-full bg-white/15" />
        </div>
      </div>
    </div>
  );
}