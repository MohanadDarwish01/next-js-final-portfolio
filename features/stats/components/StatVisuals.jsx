'use client';

/* 1. Exponential Neon Growth Curve (Projects Shipped card) */
export function GrowthCurveVisual() {
  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none relative h-40 w-full max-w-[300px] self-end sm:h-44"
    >
      <svg
        viewBox="0 0 280 165"
        fill="none"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id="statCurveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b6f04a" stopOpacity="0.28" />
            <stop offset="75%" stopColor="#b6f04a" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#b6f04a" stopOpacity="0" />
          </linearGradient>
          <filter id="statLimeGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Soft gradient area under the curve */}
        <path
          d="M 16 146 C 85 140, 165 125, 256 26 L 256 158 L 16 158 Z"
          fill="url(#statCurveFill)"
          className="stat-curve-area"
        />

        {/* Self-drawing exponential neon line */}
        <path
          d="M 16 146 C 85 140, 165 125, 256 26"
          stroke="#b6f04a"
          strokeWidth="2.5"
          strokeLinecap="round"
          filter="url(#statLimeGlow)"
          className="stat-curve-path"
        />

        {/* Milestone nodes along the curve */}
        <circle cx="16" cy="146" r="3.5" fill="#b6f04a" className="stat-curve-dot" />
        <circle cx="76" cy="138" r="3.5" fill="#b6f04a" className="stat-curve-dot" />
        <circle cx="136" cy="122" r="3.5" fill="#b6f04a" className="stat-curve-dot" />
        <circle cx="196" cy="87" r="3.5" fill="#b6f04a" className="stat-curve-dot" />

        {/* Glowing peak beacon */}
        <g className="stat-curve-dot">
          <circle cx="256" cy="26" r="14" fill="#b6f04a" fillOpacity="0.2" />
          <circle cx="256" cy="26" r="8" fill="#b6f04a" fillOpacity="0.45" />
          <circle cx="256" cy="26" r="5" fill="#d9ff7a" filter="url(#statLimeGlow)" />
        </g>
      </svg>
    </div>
  );
}

/* 2. Ascending 6-Bar Volume Chart (Live Product Users card) */
const BAR_HEIGHTS = [16, 28, 40, 56, 76, 100];

export function AscendingBarsVisual() {
  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="mt-8 flex h-24 w-full items-end justify-between gap-2.5 sm:gap-3"
    >
      {BAR_HEIGHTS.map((height, idx) => {
        const isPeak = idx === BAR_HEIGHTS.length - 1;
        return (
          <div
            key={idx}
            className="flex h-full flex-1 items-end"
          >
            <span
              style={{ height: `${height}%` }}
              className={`stat-bar-col block w-full origin-bottom rounded-md transition-transform duration-300 ${
                isPeak
                  ? 'bg-[#b6f04a] shadow-[0_0_28px_-2px_rgba(182,240,74,0.85)]'
                  : 'border border-white/10 bg-white/[0.06] group-hover:border-white/15 group-hover:bg-white/[0.09]'
              }`}
            />
          </div>
        );
      })}
    </div>
  );
}

/* 3. Connected Client Feedback Node Network (Satisfaction card) */
export function NetworkReviewsVisual() {
  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none relative hidden h-40 w-[250px] shrink-0 self-end sm:block"
    >
      {/* Subtle connector lines + central neon hub */}
      <svg
        viewBox="0 0 250 160"
        fill="none"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d="M 92 34 L 146 46 L 114 84 L 140 130 L 82 138"
          stroke="rgba(182, 240, 74, 0.28)"
          strokeWidth="1.2"
        />
        <path
          d="M 114 84 L 178 90"
          stroke="rgba(182, 240, 74, 0.25)"
          strokeWidth="1.2"
        />

        {/* Secondary subtle nodes */}
        <circle cx="146" cy="46" r="3.2" fill="#b6f04a" fillOpacity="0.55" />
        <circle cx="140" cy="130" r="3.2" fill="#b6f04a" fillOpacity="0.55" />

        {/* Central glowing lime hub */}
        <circle cx="114" cy="84" r="14" fill="#b6f04a" fillOpacity="0.16" />
        <circle cx="114" cy="84" r="6" fill="#b6f04a" fillOpacity="0.4" />
        <circle cx="114" cy="84" r="3.8" fill="#d9ff7a" />
      </svg>

      {/* Mini Feedback Card 1 (Top-Left) */}
      <div className="stat-node-card absolute left-2 top-3 flex w-28 items-center gap-2 rounded-lg border border-white/10 bg-[#141914]/90 p-2 backdrop-blur-md">
        <span className="h-4 w-4 shrink-0 rounded-full bg-white/15" />
        <div className="flex-1 space-y-1">
          <span className="block h-1.5 w-14 rounded-full bg-white/25" />
          <span className="block h-1 w-10 rounded-full bg-white/12" />
        </div>
      </div>

      {/* Mini Feedback Card 2 (Middle-Right) */}
      <div className="stat-node-card absolute right-0 top-[72px] flex w-28 items-center gap-2 rounded-lg border border-white/10 bg-[#141914]/90 p-2 backdrop-blur-md">
        <span className="h-4 w-4 shrink-0 rounded-full bg-white/15" />
        <div className="flex-1 space-y-1">
          <span className="block h-1.5 w-12 rounded-full bg-white/25" />
          <span className="block h-1 w-9 rounded-full bg-white/12" />
        </div>
      </div>

      {/* Mini Feedback Card 3 (Bottom-Left) */}
      <div className="stat-node-card absolute bottom-1 left-0 flex w-28 items-center gap-2 rounded-lg border border-white/10 bg-[#141914]/90 p-2 backdrop-blur-md">
        <span className="h-4 w-4 shrink-0 rounded-full bg-white/15" />
        <div className="flex-1 space-y-1">
          <span className="block h-1.5 w-14 rounded-full bg-white/25" />
          <span className="block h-1 w-11 rounded-full bg-white/12" />
        </div>
      </div>
    </div>
  );
}