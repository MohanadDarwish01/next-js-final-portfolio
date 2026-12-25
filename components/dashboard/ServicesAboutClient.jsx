'use client';

import { useState } from 'react';
import { Briefcase, LayoutList, User } from 'lucide-react';
import AboutEditorClient from './AboutEditorClient';
import ServiceCatalogEditorClient from './ServiceCatalogEditorClient';
import ServiceFormBuilderClient from './ServiceFormBuilderClient';

export default function ServicesAboutClient() {
  const [tab, setTab] = useState('about');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Services &amp; About Studio
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configure your bilingual About page, portrait/CV media, and per-service dynamic forms.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-[#0a0b09] p-1">
          <button
            type="button"
            onClick={() => setTab('about')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'about'
                ? 'bg-[#b6f04a] text-[#080a08]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            About Page
          </button>
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'catalog'
                ? 'bg-[#b6f04a] text-[#080a08]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <LayoutList className="h-3.5 w-3.5" />
            Services Catalog
          </button>
          <button
            type="button"
            onClick={() => setTab('services')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'services'
                ? 'bg-[#b6f04a] text-[#080a08]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            Service Forms
          </button>
        </div>
      </div>

      {tab === 'about' ? (
        <AboutEditorClient />
      ) : tab === 'catalog' ? (
        <ServiceCatalogEditorClient />
      ) : (
        <ServiceFormBuilderClient />
      )}
    </div>
  );
}
