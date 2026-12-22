'use client';

import { useEffect, useState } from 'react';
import { History, RotateCcw, X } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  getProjectRevisions,
  restoreProjectRevision,
} from '@/features/projects/services/projects.service';

export default function RevisionHistoryModal({ projectId, onClose, onRestored }) {
  const [revisions, setRevisions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getProjectRevisions(projectId).then((data) => {
      if (!cancelled) {
        setRevisions(data);
        setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const handleRestore = async (revId) => {
    const restoredDraft = await restoreProjectRevision(projectId, revId);
    toast.success('Revision restored into current draft (simulated)');
    onRestored?.(restoredDraft);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Project Version History"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#0d110d] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#b6f04a]" />
            <h2 className="text-base font-bold text-white">Version History</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isLoading ? (
          <p className="py-10 text-center text-xs text-zinc-400">Loading revisions...</p>
        ) : revisions.length === 0 ? (
          <p className="py-10 text-center text-xs text-zinc-400">No saved revisions yet.</p>
        ) : (
          <div className="max-h-96 space-y-2.5 overflow-y-auto">
            {revisions.map((rev) => (
              <div
                key={rev.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121612] p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#b6f04a]">
                      v{rev.versionNumber}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] uppercase text-zinc-300">
                      {rev.kind}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-white">{rev.note}</p>
                  <p className="font-mono text-[10px] text-zinc-500">
                    {new Date(rev.createdAt).toLocaleString()} · {rev.snapshot?.blocks?.length || 0} blocks
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRestore(rev.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#b6f04a]/45 bg-[#b6f04a]/10 px-3 py-1.5 text-xs font-semibold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restore</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
