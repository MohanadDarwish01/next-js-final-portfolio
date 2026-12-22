'use client';

import { RotateCcw, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { resetMockStore } from '@/features/projects/services/mockStore';
import { ALLOWED_EMBED_PROVIDERS } from '@/features/projects/schemas/project.contracts';

export default function DashboardSettingsPage() {
  const handleReset = () => {
    resetMockStore();
    toast.success('Mock store reset to initial seed data');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Studio Settings (Preview)</h1>
        <p className="text-sm text-zinc-400">
          Frontend simulation controls and embed security policy overview.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#101410] p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <ShieldCheck className="h-4 w-4 text-[#b6f04a]" />
          <span>Iframe & Embed Security Policy</span>
        </div>
        <p className="text-xs leading-relaxed text-zinc-400">
          External embeds require HTTPS, reject unsafe schemes (`javascript:`, `data:`, `file:`),
          use restrictive `sandbox` attributes without `allow-top-navigation`, and never proxy
          sites to bypass `X-Frame-Options` or CSP.
        </p>
        <div className="flex flex-wrap gap-2">
          {Object.values(ALLOWED_EMBED_PROVIDERS).map((p) => (
            <span
              key={p.label}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-zinc-200"
            >
              {p.label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#101410] p-6">
        <div>
          <h2 className="text-sm font-bold text-white">Reset Simulated Mock Data</h2>
          <p className="text-xs text-zinc-400">
            Restore all 20 projects, revisions, templates, and media assets to initial state.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Mock Store</span>
        </button>
      </div>
    </div>
  );
}
