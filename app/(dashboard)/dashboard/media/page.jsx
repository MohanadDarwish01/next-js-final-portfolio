'use client';

import MediaLibraryClient from '@/features/media/components/MediaLibraryClient';

export default function DashboardMediaPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Media Asset Library</h1>
        <p className="text-sm text-zinc-400">
          Browse, preview, upload local mock previews, and reuse assets across project blocks.
        </p>
      </div>
      <div className="rounded-3xl border border-white/10 bg-[#0d110d] p-5 sm:p-6">
        <MediaLibraryClient />
      </div>
    </div>
  );
}
