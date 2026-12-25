'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import {
  useAdminServices,
  useCreateService,
  useDeleteService,
  useUpdateService,
} from '@/lib/dashboard-api/hooks';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const ICON_OPTIONS = ['code', 'layers', 'palette', 'pen', 'sparkles', 'gauge'];

const EMPTY_FORM = {
  slug: '',
  number: '01',
  icon: 'code',
  category_slug: '',
  category: { en: '', ar: '' },
  badge: { en: '', ar: '' },
  title: { en: '', ar: '' },
  description: { en: '', ar: '' },
  tagsText: { en: '', ar: '' },
  deliverablesText: { en: '', ar: '' },
  timeline: { en: '', ar: '' },
  href: '#contact',
  featured: false,
  is_active: true,
};

function splitList(text) {
  return String(text || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function ServiceCatalogEditorClient() {
  const { data: res, isLoading, isError, error } = useAdminServices();
  const createService = useCreateService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [lang, setLang] = useState('en');
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const items = res?.data || [];

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      number: String(items.length + 1).padStart(2, '0'),
    });
    setFieldErrors({});
    setShowForm(true);
  };

  const openEdit = (svc) => {
    setEditingId(svc.id);
    setForm({
      slug: svc.slug || '',
      number: svc.number || '01',
      icon: svc.icon || 'code',
      category_slug: svc.category_slug || '',
      category: { en: svc.category?.en || '', ar: svc.category?.ar || '' },
      badge: { en: svc.badge?.en || '', ar: svc.badge?.ar || '' },
      title: { en: svc.title?.en || '', ar: svc.title?.ar || '' },
      description: { en: svc.description?.en || '', ar: svc.description?.ar || '' },
      tagsText: {
        en: Array.isArray(svc.tags?.en) ? svc.tags.en.join(', ') : '',
        ar: Array.isArray(svc.tags?.ar) ? svc.tags.ar.join(', ') : '',
      },
      deliverablesText: {
        en: Array.isArray(svc.deliverables?.en) ? svc.deliverables.en.join(', ') : '',
        ar: Array.isArray(svc.deliverables?.ar) ? svc.deliverables.ar.join(', ') : '',
      },
      timeline: { en: svc.timeline?.en || '', ar: svc.timeline?.ar || '' },
      href: svc.href || '#contact',
      featured: Boolean(svc.featured),
      is_active: Boolean(svc.is_active),
    });
    setFieldErrors({});
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFieldErrors({});

    const payload = {
      slug: form.slug,
      number: form.number,
      icon: form.icon,
      category_slug: form.category_slug || null,
      category: form.category,
      badge: form.badge,
      title: form.title,
      description: form.description,
      tags: {
        en: splitList(form.tagsText.en),
        ar: splitList(form.tagsText.ar),
      },
      deliverables: {
        en: splitList(form.deliverablesText.en),
        ar: splitList(form.deliverablesText.ar),
      },
      timeline: form.timeline,
      href: form.href || '#contact',
      featured: form.featured,
      is_active: form.is_active,
    };

    try {
      if (editingId) {
        await updateService.mutateAsync({ id: editingId, payload });
        toast.success('Service updated.');
      } else {
        await createService.mutateAsync(payload);
        toast.success('Service created.');
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      if (err?.errors) setFieldErrors(err.errors);
      toast.error(err?.message || 'Unable to save service.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteService.mutateAsync(deleteTarget.id);
      toast.success('Service deleted.');
      setDeleteTarget(null);
    } catch (err) {
      const msg = err?.message || 'Unable to delete service.';
      setDeleteError(msg);
      toast.error(msg);
    }
  };

  const isSaving = createService.isPending || updateService.isPending;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-zinc-400">
          Manage service catalog metadata: category slugs, stack tags, timelines, and deliverables.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#b6f04a] px-3.5 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Service
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="studio-card space-y-4 rounded-2xl border-[#b6f04a]/30 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#b6f04a]">
              {editingId ? 'Edit Service' : 'New Service'}
            </h3>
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

          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              type="text"
              placeholder="slug (e.g. api-architecture)"
              value={form.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              required
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              placeholder="number (01)"
              value={form.number}
              onChange={(e) => setForm((p) => ({ ...p, number: e.target.value }))}
              required
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <select
              value={form.icon}
              onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            >
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                  {ic}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="category_slug (e.g. engineering)"
              value={form.category_slug}
              onChange={(e) => setForm((p) => ({ ...p, category_slug: e.target.value }))}
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
          </div>

          <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              placeholder={`Title (${lang.toUpperCase()})`}
              value={form.title[lang]}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: { ...p.title, [lang]: e.target.value } }))
              }
              required={lang === 'en'}
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              placeholder={`Category Label (${lang.toUpperCase()})`}
              value={form.category[lang]}
              onChange={(e) =>
                setForm((p) => ({ ...p, category: { ...p.category, [lang]: e.target.value } }))
              }
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              placeholder={`Timeline (${lang.toUpperCase()}, e.g. 4–8 Weeks)`}
              value={form.timeline[lang]}
              onChange={(e) =>
                setForm((p) => ({ ...p, timeline: { ...p.timeline, [lang]: e.target.value } }))
              }
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
          </div>

          <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="space-y-3">
            <textarea
              rows={2}
              placeholder={`Description / Summary (${lang.toUpperCase()})`}
              value={form.description[lang]}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  description: { ...p.description, [lang]: e.target.value },
                }))
              }
              required={lang === 'en'}
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              placeholder={`Tags (${lang.toUpperCase()}, comma-separated: Next.js, Laravel)`}
              value={form.tagsText[lang]}
              onChange={(e) =>
                setForm((p) => ({ ...p, tagsText: { ...p.tagsText, [lang]: e.target.value } }))
              }
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              placeholder={`Deliverables (${lang.toUpperCase()}, comma-separated)`}
              value={form.deliverablesText[lang]}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  deliverablesText: { ...p.deliverablesText, [lang]: e.target.value },
                }))
              }
              required={lang === 'en'}
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-4 text-xs text-zinc-300">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="accent-[#b6f04a]"
                />
                Featured
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                  className="accent-[#b6f04a]"
                />
                Active
              </label>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {isSaving ? 'Saving...' : 'Save Service'}
            </button>
          </div>
        </form>
      )}

      {isError && (
        <div className="studio-card rounded-2xl border-rose-500/35 p-4 text-xs text-rose-200">
          {error?.message || 'Unable to load services.'}
        </div>
      )}

      {isLoading ? (
        <div className="h-32 animate-pulse rounded-2xl border border-white/10 bg-[#11130e]" />
      ) : (
        <div className="space-y-3">
          {items.map((svc) => (
            <div
              key={svc.id}
              className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[#b6f04a]">{svc.number}</span>
                  <span className="text-sm font-bold text-white">
                    {svc.title?.en || svc.slug}
                  </span>
                  {svc.category_slug && (
                    <span className="rounded-full border border-white/10 bg-[#0a0b09] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                      {svc.category_slug}
                    </span>
                  )}
                  {svc.timeline?.en && (
                    <span className="rounded-full border border-[#b6f04a]/30 bg-[#b6f04a]/10 px-2 py-0.5 font-mono text-[10px] text-[#b6f04a]">
                      {svc.timeline.en}
                    </span>
                  )}
                </div>
                {Array.isArray(svc.tags?.en) && svc.tags.en.length > 0 && (
                  <p className="text-[11px] text-zinc-400">
                    Tags: {svc.tags.en.join(', ')}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(svc)}
                  className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:border-[#b6f04a]/45 hover:text-[#b6f04a]"
                  title="Edit service"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError(null);
                    setDeleteTarget(svc);
                  }}
                  className="cursor-pointer rounded-lg border border-rose-500/25 p-1.5 text-rose-300 hover:bg-rose-500/15"
                  title="Delete service"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        entityType="Service"
        itemTitle={deleteTarget?.title?.en || deleteTarget?.slug || ''}
        warningNote="Deleting this service permanently removes it from the public catalog."
        isPending={deleteService.isPending}
        errorMessage={deleteError}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
