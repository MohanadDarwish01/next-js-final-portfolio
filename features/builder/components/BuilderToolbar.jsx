'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  History,
  Loader2,
  Monitor,
  Redo2,
  Save,
  Send,
  Smartphone,
  Tablet,
  Undo2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBuilderStore } from '../store/useBuilderStore';

export default function BuilderToolbar({
  onSaveDraft,
  onPublish,
  onOpenHistory,
  isPublishing = false,
}) {
  const project = useBuilderStore((s) => s.project);
  const title = useBuilderStore((s) => s.title);
  const setTitle = useBuilderStore((s) => s.setTitle);
  const viewport = useBuilderStore((s) => s.viewport);
  const setViewport = useBuilderStore((s) => s.setViewport);
  const saveStatus = useBuilderStore((s) => s.saveStatus);
  const history = useBuilderStore((s) => s.history);
  const undo = useBuilderStore((s) => s.undo);
  const redo = useBuilderStore((s) => s.redo);

  const isPublished = project?.status === 'published';

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d110d] px-4 py-2.5">
      {/* Left: Back + Title + Status */}
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/dashboard/projects"
          aria-label="Back to projects"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:border-white/25 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
        </Link>

        <input
          type="text"
          aria-label="Project title"
          value={title.en}
          onChange={(e) => setTitle('en', e.target.value)}
          className="w-44 truncate rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-bold text-white hover:border-white/15 focus:border-[#b6f04a] focus:bg-black/40 focus:outline-none sm:w-64"
        />

        <span
          className={cn(
            'hidden rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase sm:inline-block',
            isPublished
              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
              : 'border-amber-400/35 bg-amber-500/15 text-amber-300'
          )}
        >
          {isPublished ? 'Published' : 'Draft'}
        </span>

        <span className="hidden items-center gap-1 font-mono text-[11px] text-zinc-400 md:inline-flex">
          {saveStatus === 'saving' && (
            <>
              <Loader2 className="h-3 w-3 animate-spin text-[#b6f04a]" />
              <span>Saving...</span>
            </>
          )}
          {saveStatus === 'saved' && (
            <>
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              <span>Saved (Local)</span>
            </>
          )}
          {saveStatus === 'dirty' && (
            <>
              <Clock className="h-3 w-3 text-amber-400" />
              <span>Unsaved edits</span>
            </>
          )}
        </span>
      </div>

      {/* Center: Undo/Redo + Viewport */}
      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
          <button
            type="button"
            onClick={undo}
            disabled={!history.past.length}
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
            className="rounded-md p-1.5 text-zinc-300 hover:bg-white/10 disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!history.future.length}
            aria-label="Redo"
            title="Redo (Ctrl+Y)"
            className="rounded-md p-1.5 text-zinc-300 hover:bg-white/10 disabled:opacity-35"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>

        <div className="hidden items-center rounded-lg border border-white/10 bg-black/40 p-0.5 sm:flex">
          {[
            { id: 'desktop', icon: Monitor, label: 'Desktop' },
            { id: 'tablet', icon: Tablet, label: 'Tablet' },
            { id: 'mobile', icon: Smartphone, label: 'Mobile' },
          ].map((v) => {
            const Icon = v.icon;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewport(v.id)}
                aria-label={`${v.label} preview`}
                aria-pressed={viewport === v.id}
                className={cn(
                  'rounded-md p-1.5 transition-colors',
                  viewport === v.id
                    ? 'bg-[#b6f04a] text-[#0a0c0a]'
                    : 'text-zinc-400 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: History, Preview, Save Draft, Publish */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenHistory}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-white/25 hover:text-white"
        >
          <History className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">History</span>
        </button>

        {project?.slug && (
          <Link
            href={`/projects/${project.slug}?preview=draft`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-white/25 hover:text-white"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Preview</span>
          </Link>
        )}

        <button
          type="button"
          onClick={onSaveDraft}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Save Draft</span>
        </button>

        <button
          type="button"
          onClick={onPublish}
          disabled={isPublishing}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#b6f04a] px-3.5 py-1.5 text-xs font-bold text-[#0a0c0a] hover:brightness-110 disabled:opacity-60"
        >
          {isPublishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          <span>{isPublished ? 'Update' : 'Publish'}</span>
        </button>
      </div>
    </header>
  );
}
