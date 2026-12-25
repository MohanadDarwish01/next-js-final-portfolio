'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Mic, Search, Trash2 } from 'lucide-react';
import {
  useAdminSubmissions,
  useDeleteSubmission,
  useUpdateSubmission,
} from '@/lib/dashboard-api/hooks';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const STATUSES = ['all', 'new', 'read', 'replied', 'archived'];

export default function SubmissionsClient() {
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const { data: res, isLoading, isError, error } = useAdminSubmissions({
    status: status === 'all' ? '' : status,
    search,
  });
  const updateSubmission = useUpdateSubmission();
  const deleteSubmission = useDeleteSubmission();

  const items = res?.data?.data || res?.data || [];

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await updateSubmission.mutateAsync({ id, payload: { status: nextStatus } });
      toast.success(`Status updated to ${nextStatus}.`);
    } catch (err) {
      toast.error(err?.message || 'Unable to update status.');
    }
  };

  const handleDelete = (sub) => {
    setDeleteError(null);
    setDeleteTarget(sub);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteSubmission.mutateAsync(deleteTarget.id);
      toast.success('Submission deleted.');
      setDeleteTarget(null);
    } catch (err) {
      const msg = err?.message || 'Unable to delete submission.';
      setDeleteError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          Service Submissions &amp; Voice Briefs
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Review dynamic multi-step answers and listen to private client voice notes.
        </p>
      </div>

      {/* Filters */}
      <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full rounded-xl border border-white/10 bg-[#0a0b09] py-2 ps-9 pe-3 text-xs text-white outline-none focus:border-[#b6f04a]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatus(st)}
              className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase ${
                status === st
                  ? 'bg-[#b6f04a] text-[#080a08]'
                  : 'border border-white/10 bg-[#0a0b09] text-zinc-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {isError && (
        <div className="studio-card rounded-2xl border-rose-500/35 p-4 text-xs text-rose-200">
          {error?.message || 'Unable to load submissions.'}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-white/10 bg-[#11130e]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="studio-card rounded-2xl p-10 text-center text-sm text-zinc-400">
          No service form submissions found.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((sub) => (
            <article key={sub.id} className="studio-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/8 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-white">
                      {sub.name || 'Anonymous Client'}
                    </h3>
                    {sub.service?.slug && (
                      <span className="rounded-full border border-[#b6f04a]/35 bg-[#b6f04a]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#b6f04a]">
                        {sub.service.title?.en || sub.service.slug}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                    {[sub.email, sub.phone, sub.language?.toUpperCase()]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={sub.status}
                    onChange={(e) => handleStatusChange(sub.id, e.target.value)}
                    className="rounded-lg border border-white/10 bg-[#0a0b09] px-2.5 py-1 font-mono text-xs text-zinc-200 outline-none focus:border-[#b6f04a]"
                  >
                    <option value="new">new</option>
                    <option value="read">read</option>
                    <option value="replied">replied</option>
                    <option value="archived">archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(sub)}
                    aria-label="Delete submission"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:border-rose-400/50 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Dynamic Answers */}
              <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Object.entries(sub.answers || {}).map(([key, val]) => (
                  <div
                    key={key}
                    className="rounded-xl border border-white/8 bg-[#0a0b09]/75 p-3"
                  >
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      {key}
                    </dt>
                    <dd className="mt-1 text-xs text-zinc-200">
                      {Array.isArray(val) ? val.join(', ') : String(val ?? '')}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Private Audio Player + Download */}
              {sub.has_voice_note && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#b6f04a]/25 bg-[#0a0b09] p-3.5">
                  <div className="flex min-w-[240px] flex-1 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#b6f04a]/15 text-[#b6f04a]">
                      <Mic className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-[11px] font-semibold text-white">
                        {sub.voice?.name || 'Voice Recording'}
                        {sub.voice?.duration_sec
                          ? ` (${sub.voice.duration_sec}s)`
                          : ''}
                      </p>
                      <audio
                        controls
                        preload="none"
                        src={`/api/dashboard/proxy/admin/submissions/${sub.id}/voice`}
                        className="mt-1.5 h-8 w-full max-w-md"
                      />
                    </div>
                  </div>

                  <a
                    href={`/api/dashboard/proxy/admin/submissions/${sub.id}/voice?download=1`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1.5 text-xs font-bold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#080a08]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Audio</span>
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        entityType="Submission"
        itemName={deleteTarget?.name || deleteTarget?.email || `#${deleteTarget?.id || ''}`}
        warningNote="Deleting this submission permanently removes its answers and any attached private voice recording."
        isPending={deleteSubmission.isPending}
        error={deleteError}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
