'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  useAdminReviews,
  useCreateReview,
  useDeleteReview,
  useReorderReviews,
  useUpdateReview,
} from '@/lib/dashboard-api/hooks';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const SOURCES = ['client', 'linkedin', 'clutch', 'upwork', 'google', 'other'];

const EMPTY_FORM = {
  author_name: { en: '', ar: '' },
  author_role: { en: '', ar: '' },
  company: '',
  tag: { en: '', ar: '' },
  rating: 5,
  quote: { en: '', ar: '' },
  avatar_path: '',
  source: 'client',
  is_featured: false,
  is_published: true,
};

export default function ReviewsManagerClient() {
  const { data: res, isLoading, isError, error } = useAdminReviews();
  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();
  const reorderReviews = useReorderReviews();

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [lang, setLang] = useState('en');
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const items = res?.data || [];

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setShowForm(true);
  };

  const openEdit = (rev) => {
    setEditingId(rev.id);
    setForm({
      author_name: { en: rev.author_name?.en || '', ar: rev.author_name?.ar || '' },
      author_role: { en: rev.author_role?.en || '', ar: rev.author_role?.ar || '' },
      company: rev.company || '',
      tag: { en: rev.tag?.en || '', ar: rev.tag?.ar || '' },
      rating: rev.rating ?? 5,
      quote: { en: rev.quote?.en || '', ar: rev.quote?.ar || '' },
      avatar_path: rev.avatar_path || '',
      source: rev.source || 'client',
      is_featured: Boolean(rev.is_featured),
      is_published: Boolean(rev.is_published),
    });
    setFieldErrors({});
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      if (editingId) {
        await updateReview.mutateAsync({ id: editingId, payload: form });
        toast.success('Review updated.');
      } else {
        await createReview.mutateAsync(form);
        toast.success('Review created.');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      if (err?.errors) setFieldErrors(err.errors);
      toast.error(err?.message || 'Unable to save review.');
    }
  };

  const handleToggle = async (rev, field) => {
    try {
      await updateReview.mutateAsync({
        id: rev.id,
        payload: { [field]: !rev[field] },
      });
      toast.success('Review updated.');
    } catch (err) {
      toast.error(err?.message || 'Unable to update review.');
    }
  };

  const handleMove = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    try {
      await reorderReviews.mutateAsync(next.map((r) => r.id));
      toast.success('Review order updated.');
    } catch (err) {
      toast.error(err?.message || 'Unable to reorder reviews.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteReview.mutateAsync(deleteTarget.id);
      toast.success('Review deleted.');
      setDeleteTarget(null);
    } catch (err) {
      const msg = err?.message || 'Unable to delete review.';
      setDeleteError(msg);
      toast.error(msg);
    }
  };

  const isSaving = createReview.isPending || updateReview.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Client Reviews &amp; Testimonials
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage bilingual client quotes, ratings, featured spotlights, and display order.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c]"
        >
          <Plus className="h-4 w-4" />
          Add Review
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="studio-card space-y-4 rounded-2xl border-[#b6f04a]/30 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#b6f04a]">
              {editingId ? 'Edit Review' : 'New Review'}
            </h2>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-white/10 bg-[#0a0b09] p-0.5">
                {['en', 'ar'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-bold uppercase ${
                      lang === code
                        ? 'bg-[#b6f04a] text-[#080a08]'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {Object.keys(fieldErrors).length > 0 && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
              {Object.entries(fieldErrors).map(([k, v]) => (
                <div key={k}>
                  <span className="font-mono">{k}</span>: {Array.isArray(v) ? v[0] : v}
                </div>
              ))}
            </div>
          )}

          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="grid grid-cols-1 gap-3 md:grid-cols-2"
          >
            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Author Name ({lang.toUpperCase()})
              </label>
              <input
                type="text"
                required={lang === 'en'}
                value={form.author_name[lang]}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    author_name: { ...p.author_name, [lang]: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Author Role ({lang.toUpperCase()})
              </label>
              <input
                type="text"
                required={lang === 'en'}
                value={form.author_role[lang]}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    author_role: { ...p.author_role, [lang]: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Company</label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">
                Tag / Project Label ({lang.toUpperCase()})
              </label>
              <input
                type="text"
                value={form.tag[lang]}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    tag: { ...p.tag, [lang]: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>
          </div>

          <div dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <label className="mb-1 block text-xs text-zinc-400">
              Quote ({lang.toUpperCase()})
            </label>
            <textarea
              rows={3}
              required={lang === 'en'}
              value={form.quote[lang]}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  quote: { ...p.quote, [lang]: e.target.value },
                }))
              }
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Rating (1-5)</label>
              <select
                value={form.rating}
                onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Source</label>
              <select
                value={form.source}
                onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs uppercase text-white"
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Avatar Path / URL</label>
              <input
                type="text"
                placeholder="/images/clients/avatar1.png"
                value={form.avatar_path}
                onChange={(e) => setForm((p) => ({ ...p, avatar_path: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_published: e.target.checked }))
                  }
                  className="accent-[#b6f04a]"
                />
                Published
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_featured: e.target.checked }))
                  }
                  className="accent-[#b6f04a]"
                />
                Featured
              </label>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {isSaving ? 'Saving...' : 'Save Review'}
            </button>
          </div>
        </form>
      )}

      {isError && (
        <div className="studio-card rounded-2xl border-rose-500/35 p-4 text-xs text-rose-200">
          {error?.message || 'Unable to load reviews.'}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-white/10 bg-[#11130e]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="studio-card rounded-2xl p-10 text-center text-sm text-zinc-400">
          No reviews yet. Click &ldquo;Add Review&rdquo; to publish your first testimonial.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((rev, idx) => (
            <article
              key={rev.id}
              className="studio-card flex flex-wrap items-start justify-between gap-4 rounded-2xl p-4"
            >
              <div className="min-w-[240px] flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-white">
                    {rev.author_name?.en || rev.author_name?.ar}
                  </h3>
                  <span className="text-xs text-zinc-400">
                    {rev.author_role?.en || rev.author_role?.ar}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#b6f04a]/30 bg-[#b6f04a]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#b6f04a]">
                    <Star className="h-3 w-3 fill-[#b6f04a]" />
                    {rev.rating}.0
                  </span>
                  <span className="rounded-full border border-white/10 bg-[#0a0b09] px-2 py-0.5 font-mono text-[10px] uppercase text-zinc-400">
                    {rev.source}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${
                      rev.locale_status === 'complete'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {rev.locale_status === 'complete' ? 'EN + AR' : 'AR Pending'}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-zinc-300">
                  &ldquo;{rev.quote?.en || rev.quote?.ar}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0 || reorderReviews.isPending}
                  onClick={() => handleMove(idx, -1)}
                  className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                  title="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1 || reorderReviews.isPending}
                  onClick={() => handleMove(idx, 1)}
                  className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                  title="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(rev, 'is_featured')}
                  className={`cursor-pointer rounded-lg border p-1.5 ${
                    rev.is_featured
                      ? 'border-[#b6f04a]/45 bg-[#b6f04a]/15 text-[#b6f04a]'
                      : 'border-white/10 text-zinc-500 hover:text-white'
                  }`}
                  title="Toggle featured"
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(rev, 'is_published')}
                  className={`cursor-pointer rounded-lg border p-1.5 ${
                    rev.is_published
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/10 text-zinc-500 hover:text-white'
                  }`}
                  title="Toggle published"
                >
                  {rev.is_published ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(rev)}
                  className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:border-[#b6f04a]/45 hover:text-[#b6f04a]"
                  title="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError(null);
                    setDeleteTarget(rev);
                  }}
                  className="cursor-pointer rounded-lg border border-rose-500/25 p-1.5 text-rose-300 hover:bg-rose-500/15"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        entityType="Review"
        itemTitle={deleteTarget?.author_name?.en || deleteTarget?.company || ''}
        warningNote="This permanently removes the review from your portfolio and flushes the public cache."
        isPending={deleteReview.isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}
