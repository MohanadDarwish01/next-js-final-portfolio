'use client';

import { Sparkles } from 'lucide-react';

export default function ModulePlaceholder({
  badge = 'STUDIO MODULE',
  title,
  description,
  endpoints = [],
}) {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/10 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-[#b6f04a]">
          <Sparkles className="h-3 w-3" />
          {badge}
        </span>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">{description}</p>
      </div>

      <div className="studio-card rounded-2xl p-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">
          Connected BFF Proxy Endpoints
        </p>
        <ul className="mt-3 space-y-2">
          {endpoints.map((ep) => (
            <li
              key={ep}
              className="rounded-xl border border-white/8 bg-black/30 px-3.5 py-2 font-mono text-xs text-[#b6f04a]"
            >
              {ep}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
