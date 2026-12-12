'use client';

export default function HeroLoader({ progress }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0c0a] px-6">
      <div className="w-full max-w-xs space-y-3">
        <div className="flex items-center justify-between text-xs tracking-[0.2em] text-zinc-400">
          <span>LOADING EXPERIENCE</span>
          <span className="font-mono text-[#b6f04a]">{progress}%</span>
        </div>
        <div className="h-[2px] w-full overflow-hidden bg-zinc-800">
          <div
            className="h-full bg-[#b6f04a] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}