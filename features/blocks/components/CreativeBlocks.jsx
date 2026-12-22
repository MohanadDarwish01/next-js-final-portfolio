'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ColorPaletteBlock({ content }) {
  const [copiedHex, setCopiedHex] = useState(null);
  const colors = Array.isArray(content?.colors) ? content.colors : [];

  const copyHex = (hex) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1500);
    }
  };

  return (
    <div className="space-y-4">
      {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {colors.map((c, i) => (
          <button
            key={i}
            type="button"
            onClick={() => copyHex(c.hex)}
            className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101410] text-start transition-colors hover:border-[#b6f04a]/45"
          >
            <div className="relative h-24 w-full" style={{ backgroundColor: c.hex }}>
              <span className="absolute end-2.5 top-2.5 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                {copiedHex === c.hex ? <Check className="h-3 w-3 text-[#b6f04a]" /> : <Copy className="h-3 w-3" />}
                {copiedHex === c.hex ? 'Copied' : 'Copy'}
              </span>
            </div>
            <div className="space-y-0.5 p-3.5">
              <p className="text-sm font-bold text-white">{c.name}</p>
              <p className="font-mono text-xs text-[#b6f04a]">{c.hex}</p>
              {c.role && <p className="text-xs text-zinc-400">{c.role}</p>}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function TypographyShowcaseBlock({ content }) {
  return (
    <div className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
        <h3 className="text-lg font-bold text-white">{content?.title || 'Typography'}</h3>
        <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
          <span className="rounded-full border border-white/10 px-2.5 py-1">{content?.primaryFont || 'Outfit'}</span>
          {content?.secondaryFont && (
            <span className="rounded-full border border-white/10 px-2.5 py-1">{content.secondaryFont}</span>
          )}
        </div>
      </div>
      <p className="text-2xl font-bold leading-tight text-white sm:text-4xl">
        {content?.sampleHeadline || 'Typography Specimen'}
      </p>
      <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
        {content?.sampleBody}
      </p>
    </div>
  );
}

export function LogoVariationsBlock({ content }) {
  const variations = Array.isArray(content?.variations) ? content.variations : [];
  return (
    <div className="space-y-4">
      {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
      <div className="grid gap-4 sm:grid-cols-3">
        {variations.map((v, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-white/10 bg-[#101410]">
            <div
              className="flex h-36 items-center justify-center p-6 text-xl font-extrabold tracking-tight"
              style={{ backgroundColor: v.background || '#0a0c0a', color: v.foreground || '#ffffff' }}
            >
              {v.name}
            </div>
            <div className="border-t border-white/10 px-4 py-3">
              <p className="text-sm font-semibold text-white">{v.name}</p>
              {v.note && <p className="text-xs text-zinc-400">{v.note}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BrandIdentityBlock({ content }) {
  return (
    <div className="grid items-center gap-6 rounded-2xl border border-white/10 bg-[#101410] p-6 md:grid-cols-12 md:p-8">
      <div className="space-y-3 md:col-span-6">
        <span className="inline-block rounded-full border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#b6f04a]">
          BRAND IDENTITY
        </span>
        <h3 className="text-2xl font-extrabold text-white sm:text-3xl">{content?.brandName}</h3>
        <p className="text-base font-medium text-[#b6f04a]">{content?.tagline}</p>
        <p className="text-sm leading-relaxed text-zinc-300">{content?.story}</p>
      </div>
      {content?.image && (
        <div className="overflow-hidden rounded-xl border border-white/10 md:col-span-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={content.image} alt={content.brandName} loading="lazy" className="w-full object-cover" />
        </div>
      )}
    </div>
  );
}

export function DesignSystemBlock({ content }) {
  const tokens = Array.isArray(content?.tokens) ? content.tokens : [];
  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-[#101410] p-6">
      <div>
        <h3 className="text-lg font-bold text-white">{content?.title || 'Design Tokens'}</h3>
        {content?.summary && <p className="mt-1 text-sm text-zinc-400">{content.summary}</p>}
      </div>
      <div className="divide-y divide-white/8 overflow-hidden rounded-xl border border-white/10">
        {tokens.map((t, i) => (
          <div key={i} className="grid grid-cols-1 gap-2 px-4 py-3 text-xs sm:grid-cols-3 sm:items-center">
            <code className="font-mono font-semibold text-[#b6f04a]">{t.name}</code>
            <span className="font-mono text-zinc-200">{t.value}</span>
            <span className="text-zinc-400">{t.usage}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function UiScreenGalleryBlock({ content }) {
  const screens = Array.isArray(content?.screens) ? content.screens : [];
  return (
    <div className="space-y-4">
      {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
      <div className="grid gap-5 md:grid-cols-2">
        {screens.map((s, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-white/10 bg-[#101410]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.image} alt={s.title} loading="lazy" className="aspect-[16/10] w-full object-cover" />
            <div className="border-t border-white/10 px-4 py-3">
              <p className="text-sm font-bold text-white">{s.title}</p>
              {s.caption && <p className="text-xs text-zinc-400">{s.caption}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function UserJourneyBlock({ content }) {
  const stages = Array.isArray(content?.stages) ? content.stages : [];
  return (
    <div className="space-y-4">
      {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
      <div className="grid gap-4 md:grid-cols-3">
        {stages.map((st, i) => (
          <div key={i} className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#b6f04a]">0{i + 1}. {st.stage}</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-300">
                {st.emotion}
              </span>
            </div>
            <p className="text-sm font-medium text-white">{st.action}</p>
            {st.painPoint && (
              <p className="text-xs text-zinc-400">
                <span className="text-amber-300">Friction:</span> {st.painPoint}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectTimelineBlock({ content }) {
  const milestones = Array.isArray(content?.milestones) ? content.milestones : [];
  return (
    <div className="space-y-4">
      {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
      <div className="space-y-3 border-s border-white/15 ps-5">
        {milestones.map((m, i) => (
          <div key={i} className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <span className="absolute -start-[25px] top-5 h-2.5 w-2.5 rounded-full bg-[#b6f04a]" />
            <span className="font-mono text-xs text-[#b6f04a]">{m.phase}</span>
            <h4 className="mt-1 font-bold text-white">{m.title}</h4>
            <p className="mt-1 text-sm text-zinc-400">{m.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SocialCampaignBlock({ content }) {
  const posts = Array.isArray(content?.posts) ? content.posts : [];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-white">{content?.campaignName || 'Social Campaign'}</h3>
        <div className="flex flex-wrap gap-1.5">
          {(content?.platforms || []).map((p) => (
            <span key={p} className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-zinc-300">
              {p}
            </span>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {posts.map((post, i) => (
          <div key={i} className={cn('overflow-hidden rounded-2xl border border-white/10 bg-[#101410]')}>
            {post.image && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={post.image} alt={post.headline} loading="lazy" className="aspect-[16/10] w-full object-cover" />
            )}
            <div className="space-y-1 p-4">
              <div className="flex items-center justify-between text-xs text-[#b6f04a]">
                <span className="font-bold">{post.platform}</span>
                <span className="font-mono text-zinc-400">{post.format}</span>
              </div>
              <p className="font-semibold text-white">{post.headline}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
