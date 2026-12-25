'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Building2,
  Download,
  FileText,
  Mic,
  Search,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  useAdminMessages,
  useDeleteMessage,
  useReplyMessage,
  useUpdateMessageStatus,
} from '@/lib/dashboard-api/hooks';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const STATUSES = ['all', 'new', 'read', 'replied', 'archived'];

export default function ContactMessagesClient() {
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const { data: res, isLoading, isError, error } = useAdminMessages({
    status: status === 'all' ? '' : status,
    search,
  });

  const updateStatus = useUpdateMessageStatus();
  const replyMessage = useReplyMessage();
  const deleteMessage = useDeleteMessage();

  const items = res?.data?.data || res?.data || [];

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await updateStatus.mutateAsync({ id, status: nextStatus });
      toast.success(`Message marked as ${nextStatus}.`);
    } catch (err) {
      toast.error(err?.message || 'Unable to update message status.');
    }
  };

  const handleReplySubmit = async (id) => {
    const note = (replyDrafts[id] || '').trim();
    if (!note) {
      toast.error('Enter a reply note first.');
      return;
    }
    try {
      await replyMessage.mutateAsync({ id, reply_note: note });
      setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
      toast.success('Reply saved.');
    } catch (err) {
      toast.error(err?.message || 'Unable to save reply.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMessage.mutateAsync(deleteTarget.id);
      toast.success('Message deleted.');
      setDeleteTarget(null);
    } catch (err) {
      const msg = err?.message || 'Unable to delete message.';
      setDeleteError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, company, or subject..."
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
          {error?.message || 'Unable to load contact messages.'}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-white/10 bg-[#11130e]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="studio-card rounded-2xl p-10 text-center text-sm text-zinc-400">
          No contact messages found.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((msg) => {
            const voiceUrl = msg.has_voice_note
              ? `/api/dashboard/proxy/admin/messages/${msg.id}/voice`
              : null;
            const attachmentUrl = msg.has_attachment
              ? `/api/dashboard/proxy/admin/messages/${msg.id}/attachment`
              : null;

            return (
              <article
                key={msg.id}
                className="studio-card space-y-4 rounded-2xl p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-white">
                        {msg.name}
                      </h2>
                      {msg.company && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-zinc-200">
                          <Building2 className="h-3 w-3 text-[#b6f04a]" />
                          {msg.company}
                        </span>
                      )}
                      {msg.include_nda && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#b6f04a]/40 bg-[#b6f04a]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#b6f04a]">
                          <ShieldCheck className="h-3 w-3" />
                          NDA Requested
                        </span>
                      )}
                      {msg.budget && (
                        <span className="rounded-full border border-white/10 bg-[#0a0b09] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
                          {msg.budget}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-zinc-400">
                      {msg.email}
                      {msg.phone ? ` • ${msg.phone}` : ''}
                      {msg.subject ? ` • ${msg.subject}` : ''}
                      {msg.created_at
                        ? ` • ${new Date(msg.created_at).toLocaleString()}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={msg.status}
                      onChange={(e) => handleStatusChange(msg.id, e.target.value)}
                      className="rounded-xl border border-white/10 bg-[#0a0b09] px-2.5 py-1.5 font-mono text-[11px] uppercase text-white outline-none focus:border-[#b6f04a]"
                    >
                      {STATUSES.filter((s) => s !== 'all').map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError(null);
                        setDeleteTarget(msg);
                      }}
                      className="cursor-pointer rounded-xl border border-rose-500/25 p-2 text-rose-300 hover:bg-rose-500/15"
                      title="Delete message"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {msg.message && (
                  <p className="whitespace-pre-wrap rounded-xl border border-white/5 bg-[#0a0b09] p-3.5 text-sm leading-relaxed text-zinc-200">
                    {msg.message}
                  </p>
                )}

                {/* Voice Note Player */}
                {voiceUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#b6f04a]/25 bg-[#b6f04a]/[0.05] p-3">
                    <div className="flex min-w-[220px] flex-1 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#b6f04a]/15 text-[#b6f04a]">
                        <Mic className="h-4 w-4" />
                      </span>
                      <audio
                        controls
                        preload="none"
                        src={voiceUrl}
                        className="h-9 w-full max-w-md"
                      />
                    </div>
                    <a
                      href={voiceUrl}
                      download={msg.voice_name || `voice-${msg.id}.webm`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0a0b09] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {msg.voice_name || 'Download Audio'}
                    </a>
                  </div>
                )}

                {/* Attachment Link */}
                {attachmentUrl && (
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0a0b09] px-3.5 py-2.5">
                    <span className="inline-flex items-center gap-2 text-xs text-zinc-300">
                      <FileText className="h-4 w-4 text-[#b6f04a]" />
                      {msg.attachment_name || 'Attachment'}
                    </span>
                    <a
                      href={attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-[#b6f04a] hover:bg-[#b6f04a]/10"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </a>
                  </div>
                )}

                {/* Reply Note */}
                <div className="space-y-2 border-t border-white/5 pt-3">
                  {msg.reply_note && (
                    <div className="rounded-xl border border-[#b6f04a]/20 bg-[#b6f04a]/[0.04] p-3 text-xs text-zinc-200">
                      <span className="font-mono text-[10px] uppercase text-[#b6f04a]">
                        Reply Note
                      </span>
                      <p className="mt-1 whitespace-pre-wrap">{msg.reply_note}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={replyDrafts[msg.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [msg.id]: e.target.value,
                        }))
                      }
                      placeholder="Log an internal reply note..."
                      className="min-w-[200px] flex-1 rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
                    />
                    <button
                      type="button"
                      onClick={() => handleReplySubmit(msg.id)}
                      disabled={replyMessage.isPending}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#b6f04a] px-3.5 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Save Reply
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        entityType="Contact Message"
        itemTitle={deleteTarget ? `${deleteTarget.name} (${deleteTarget.email})` : ''}
        warningNote="This permanently deletes the inquiry along with any attached file or private voice recording."
        isPending={deleteMessage.isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}
