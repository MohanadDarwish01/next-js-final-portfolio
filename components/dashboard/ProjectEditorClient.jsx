'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Camera,
  ImagePlus,
  Layers,
  Palette,
  Plus,
  Save,
  Share2,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  useAdminProject,
  useAdminProjectCategories,
  useCreateProject,
  useDeleteProjectMedia,
  useReorderProjectMedia,
  useUpdateProject,
  useUploadProjectGallery,
} from '@/lib/dashboard-api/hooks';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const TEMPLATE_OPTIONS = [
  { id: 'case_study', label: 'Case Study', desc: 'Narrative chapters & metrics', icon: BookOpen },
  { id: 'photoshoot', label: 'Photoshoot', desc: 'Editorial gallery & frames', icon: Camera },
  { id: 'social_media', label: 'Social Media', desc: 'Campaign reels & kits', icon: Share2 },
  { id: 'branding', label: 'Branding', desc: 'Identity tokens & system', icon: Palette },
];

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function splitTags(str) {
  return String(str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildProjectFormData(state, thumbnailFile) {
  const fd = new FormData();
  fd.append('project_category_id', String(state.project_category_id));
  fd.append('slug', state.slug);
  fd.append('template_type', state.template_type);
  fd.append('category_label[en]', state.category_label.en);
  fd.append('category_label[ar]', state.category_label.ar);
  fd.append('title[en]', state.title.en);
  fd.append('title[ar]', state.title.ar);
  fd.append('description[en]', state.description.en);
  fd.append('description[ar]', state.description.ar);
  if (state.content.en) fd.append('content[en]', state.content.en);
  if (state.content.ar) fd.append('content[ar]', state.content.ar);
  if (state.quote?.en) fd.append('quote[en]', state.quote.en);
  if (state.quote?.ar) fd.append('quote[ar]', state.quote.ar);
  if (state.quote_author) fd.append('quote_author', state.quote_author);
  if (state.quote_author_role?.en) fd.append('quote_author_role[en]', state.quote_author_role.en);
  if (state.quote_author_role?.ar) fd.append('quote_author_role[ar]', state.quote_author_role.ar);
  splitTags(state.metricsText?.en).forEach((m, i) => fd.append(`metrics[en][${i}]`, m));
  splitTags(state.metricsText?.ar).forEach((m, i) => fd.append(`metrics[ar][${i}]`, m));
  if (state.client_name.en) fd.append('client_name[en]', state.client_name.en);
  if (state.client_name.ar) fd.append('client_name[ar]', state.client_name.ar);
  if (state.project_year) fd.append('project_year', state.project_year);
  if (state.live_url) fd.append('live_url', state.live_url);
  if (state.github_url) fd.append('github_url', state.github_url);
  fd.append('featured', state.featured ? '1' : '0');
  fd.append('is_published', state.is_published ? '1' : '0');

  splitTags(state.tagsText.en).forEach((t, i) => fd.append(`tags[en][${i}]`, t));
  splitTags(state.tagsText.ar).forEach((t, i) => fd.append(`tags[ar][${i}]`, t));

  state.chapters.forEach((ch, idx) => {
    fd.append(`chapters[${idx}][id]`, ch.id);
    fd.append(`chapters[${idx}][order]`, String(idx + 1));
    fd.append(`chapters[${idx}][title][en]`, ch.title.en || '');
    fd.append(`chapters[${idx}][title][ar]`, ch.title.ar || '');
    fd.append(`chapters[${idx}][body][en]`, ch.body.en || '');
    fd.append(`chapters[${idx}][body][ar]`, ch.body.ar || '');
  });

  if (thumbnailFile) {
    fd.append('thumbnail', thumbnailFile);
  }

  return fd;
}

const EMPTY_FORM = {
  project_category_id: '',
  slug: '',
  template_type: 'case_study',
  category_label: { en: '', ar: '' },
  title: { en: '', ar: '' },
  description: { en: '', ar: '' },
  content: { en: '', ar: '' },
  quote: { en: '', ar: '' },
  quote_author: '',
  quote_author_role: { en: '', ar: '' },
  metricsText: { en: '', ar: '' },
  client_name: { en: '', ar: '' },
  tagsText: { en: '', ar: '' },
  project_year: String(new Date().getFullYear()),
  live_url: '',
  github_url: '',
  featured: false,
  is_published: true,
  chapters: [],
};

export default function ProjectEditorClient({ projectId = 'new' }) {
  const isNew = projectId === 'new';
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('en');
  const [form, setForm] = useState(EMPTY_FORM);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [mediaToDelete, setMediaToDelete] = useState(null);
  const [mediaDeleteError, setMediaDeleteError] = useState(null);

  const { data: projectRes, isLoading: loadingProject } = useAdminProject(
    projectId,
    !isNew
  );
  const { data: categoriesRes } = useAdminProjectCategories();

  const createProject = useCreateProject();
  const updateProject = useUpdateProject(projectId);
  const uploadGallery = useUploadProjectGallery(projectId);
  const deleteMedia = useDeleteProjectMedia(projectId);
  const reorderMedia = useReorderProjectMedia(projectId);

  const categories = categoriesRes?.data || [];
  const project = projectRes?.data || null;

  const [syncedKey, setSyncedKey] = useState(null);
  const serverKey = !isNew && project ? `${project.id}:${project.updated_at}` : isNew && categories.length ? `new:${categories[0].id}` : null;

  if (serverKey && serverKey !== syncedKey) {
    setSyncedKey(serverKey);
    if (isNew && categories.length > 0 && !form.project_category_id) {
      setForm((prev) => ({
        ...prev,
        project_category_id: String(categories[0].id),
      }));
    } else if (!isNew && project) {
      setForm({
        project_category_id: String(project.project_category_id || ''),
        slug: project.slug || '',
        template_type: project.template_type || 'case_study',
        category_label: {
          en: project.category_label?.en || '',
          ar: project.category_label?.ar || '',
        },
        title: { en: project.title?.en || '', ar: project.title?.ar || '' },
        description: {
          en: project.description?.en || '',
          ar: project.description?.ar || '',
        },
        content: { en: project.content?.en || '', ar: project.content?.ar || '' },
        quote: { en: project.quote?.en || '', ar: project.quote?.ar || '' },
        quote_author: project.quote_author || '',
        quote_author_role: {
          en: project.quote_author_role?.en || '',
          ar: project.quote_author_role?.ar || '',
        },
        metricsText: {
          en: Array.isArray(project.metrics?.en) ? project.metrics.en.join(', ') : '',
          ar: Array.isArray(project.metrics?.ar) ? project.metrics.ar.join(', ') : '',
        },
        client_name: {
          en: project.client_name?.en || '',
          ar: project.client_name?.ar || '',
        },
        tagsText: {
          en: Array.isArray(project.tags?.en) ? project.tags.en.join(', ') : '',
          ar: Array.isArray(project.tags?.ar) ? project.tags.ar.join(', ') : '',
        },
        project_year: project.project_year || '',
        live_url: project.live_url || '',
        github_url: project.github_url || '',
        featured: Boolean(project.featured),
        is_published: Boolean(project.is_published),
        chapters: Array.isArray(project.chapters)
          ? project.chapters.map((ch, idx) => ({
              id: ch.id || `ch-${idx + 1}`,
              order: ch.order ?? idx + 1,
              title: { en: ch.title?.en || '', ar: ch.title?.ar || '' },
              body: { en: ch.body?.en || '', ar: ch.body?.ar || '' },
            }))
          : [],
      });
      setThumbnailPreview(project.thumbnail?.url || null);
    }
  }

  const setLocalized = (field, locale, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: { ...prev[field], [locale]: value },
    }));
  };

  const addChapter = () => {
    setForm((prev) => ({
      ...prev,
      chapters: [
        ...prev.chapters,
        {
          id: `ch-${Date.now().toString(36)}`,
          order: prev.chapters.length + 1,
          title: { en: '', ar: '' },
          body: { en: '', ar: '' },
        },
      ],
    }));
  };

  const updateChapter = (index, field, locale, value) => {
    setForm((prev) => {
      const next = [...prev.chapters];
      next[index] = {
        ...next[index],
        [field]: { ...next[index][field], [locale]: value },
      };
      return { ...prev, chapters: next };
    });
  };

  const moveChapter = (index, delta) => {
    setForm((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.chapters.length) return prev;
      const next = [...prev.chapters];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, chapters: next };
    });
  };

  const removeChapter = (index) => {
    setForm((prev) => ({
      ...prev,
      chapters: prev.chapters.filter((_, i) => i !== index),
    }));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type === 'image/svg+xml') {
      toast.error('SVG files are not permitted for security reasons.');
      e.target.value = '';
      return;
    }
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleGalleryUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length || isNew) return;
    try {
      await uploadGallery.mutateAsync(files);
      toast.success('Gallery images uploaded.');
    } catch (err) {
      toast.error(err?.message || 'Gallery upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDeleteGalleryImage = (mediaId) => {
    setMediaDeleteError(null);
    setMediaToDelete(mediaId);
  };

  const confirmDeleteGalleryImage = async () => {
    if (!mediaToDelete) return;
    setMediaDeleteError(null);
    try {
      await deleteMedia.mutateAsync(mediaToDelete);
      toast.success('Image removed.');
      setMediaToDelete(null);
    } catch (err) {
      const msg = err?.message || 'Unable to remove image.';
      setMediaDeleteError(msg);
      toast.error(msg);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError(null);

    const payload = thumbnailFile
      ? buildProjectFormData(form, thumbnailFile)
      : {
          project_category_id: Number(form.project_category_id),
          slug: form.slug,
          template_type: form.template_type,
          category_label: form.category_label,
          title: form.title,
          description: form.description,
          content: form.content,
          client_name: form.client_name,
          tags: {
            en: splitTags(form.tagsText.en),
            ar: splitTags(form.tagsText.ar),
          },
          project_year: form.project_year || null,
          live_url: form.live_url || null,
          github_url: form.github_url || null,
          featured: form.featured,
          is_published: form.is_published,
          chapters: form.chapters.map((ch, idx) => ({
            id: ch.id,
            order: idx + 1,
            title: ch.title,
            body: ch.body,
          })),
        };

    try {
      if (isNew) {
        const res = await createProject.mutateAsync(payload);
        toast.success('Project created!');
        const createdId = res?.data?.id;
        router.replace(
          createdId ? `/dashboard/projects/${createdId}` : '/dashboard/projects'
        );
      } else {
        await updateProject.mutateAsync(payload);
        setThumbnailFile(null);
        toast.success('Project saved!');
      }
    } catch (err) {
      setFormError(err?.message || 'Validation failed.');
      if (err?.errors) {
        setErrors(err.errors);
      }
      toast.error(err?.message || 'Please review validation errors.');
    }
  };

  const isSaving = createProject.isPending || updateProject.isPending;
  const fieldErr = (key) => errors?.[key]?.[0] || null;

  if (!isNew && loadingProject) {
    return (
      <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-[#11130e]" />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/projects"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#11130e] text-zinc-300 hover:border-[#b6f04a] hover:text-[#b6f04a]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          </Link>
          <div>
            <h1 className="text-xl font-black text-white sm:text-2xl">
              {isNew ? 'Create New Project' : `Edit: ${form.title.en || projectId}`}
            </h1>
            <p className="font-mono text-xs text-zinc-400">
              Adaptive Template & Bilingual Chapters Editor
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              setForm((p) => ({ ...p, is_published: !p.is_published }))
            }
            className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold ${
              form.is_published
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border-white/10 bg-white/[0.03] text-zinc-400'
            }`}
          >
            {form.is_published ? 'Published' : 'Draft'}
          </button>

          <button
            type="button"
            onClick={() => setForm((p) => ({ ...p, featured: !p.featured }))}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
              form.featured
                ? 'border-[#b6f04a]/45 bg-[#b6f04a]/15 text-[#b6f04a]'
                : 'border-white/10 bg-white/[0.03] text-zinc-400'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${form.featured ? 'fill-current' : ''}`}
            />
            <span>Home Swiper</span>
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] shadow-[0_0_24px_-6px_rgba(182,240,74,0.85)] transition hover:bg-[#c8f76c] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Project'}</span>
          </button>
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-200"
        >
          <p className="font-bold">{formError}</p>
          {Object.keys(errors).length > 0 && (
            <ul className="mt-2 list-disc space-y-1 ps-4 font-mono text-[11px]">
              {Object.entries(errors).map(([k, msgs]) => (
                <li key={k}>
                  {k}: {Array.isArray(msgs) ? msgs[0] : msgs}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* 1. Layout Template Selector */}
      <section className="studio-card rounded-2xl p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
          <Layers className="h-4 w-4 text-[#b6f04a]" />
          <span>Layout Template</span>
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TEMPLATE_OPTIONS.map((tpl) => {
            const Icon = tpl.icon;
            const selected = form.template_type === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, template_type: tpl.id }))
                }
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-start transition ${
                  selected
                    ? 'border-[#b6f04a] bg-[#b6f04a]/10 text-white'
                    : 'border-white/10 bg-[#0a0b09]/70 text-zinc-400 hover:border-white/25'
                }`}
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    selected ? 'text-[#b6f04a]' : 'text-zinc-500'
                  }`}
                />
                <div>
                  <p className="text-xs font-bold text-white">{tpl.label}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-400">{tpl.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Bilingual Content + Meta */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="studio-card space-y-4 rounded-2xl p-5 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-sm font-bold text-white">Bilingual Content</h2>
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#0a0b09] p-1">
              {['en', 'ar'].map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setActiveTab(loc)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${
                    activeTab === loc
                      ? 'bg-[#b6f04a] text-[#080a08]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {loc === 'en' ? 'EN (LTR)' : 'AR (RTL)'}
                </button>
              ))}
            </div>
          </div>

          <div dir={activeTab === 'ar' ? 'rtl' : 'ltr'} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Title ({activeTab.toUpperCase()})
              </label>
              <input
                type="text"
                required
                value={form.title[activeTab]}
                onChange={(e) => {
                  const val = e.target.value;
                  setLocalized('title', activeTab, val);
                  if (isNew && activeTab === 'en' && !form.slug) {
                    setForm((p) => ({ ...p, slug: slugify(val) }));
                  }
                }}
                className="w-full rounded-xl border border-white/12 bg-[#0a0b09] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#b6f04a]"
              />
              {fieldErr(`title.${activeTab}`) && (
                <p className="mt-1 text-xs text-rose-300">
                  {fieldErr(`title.${activeTab}`)}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-300">
                  Industry / Card Badge ({activeTab.toUpperCase()})
                </label>
                <input
                  type="text"
                  required
                  value={form.category_label[activeTab]}
                  onChange={(e) =>
                    setLocalized('category_label', activeTab, e.target.value)
                  }
                  placeholder={activeTab === 'en' ? 'Web Experience' : 'تجربة ويب'}
                  className="w-full rounded-xl border border-white/12 bg-[#0a0b09] px-3.5 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
                />
                {fieldErr(`category_label.${activeTab}`) && (
                  <p className="mt-1 text-xs text-rose-300">
                    {fieldErr(`category_label.${activeTab}`)}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-300">
                  Tags — comma-separated ({activeTab.toUpperCase()})
                </label>
                <input
                  type="text"
                  required
                  value={form.tagsText[activeTab]}
                  onChange={(e) =>
                    setLocalized('tagsText', activeTab, e.target.value)
                  }
                  placeholder={
                    activeTab === 'en' ? 'Next.js, UI/UX, Motion' : 'واجهة ويب, تفاعلي'
                  }
                  className="w-full rounded-xl border border-white/12 bg-[#0a0b09] px-3.5 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Summary ({activeTab.toUpperCase()})
              </label>
              <textarea
                rows={3}
                required
                value={form.description[activeTab]}
                onChange={(e) =>
                  setLocalized('description', activeTab, e.target.value)
                }
                className="w-full rounded-xl border border-white/12 bg-[#0a0b09] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Client Name ({activeTab.toUpperCase()})
              </label>
              <input
                type="text"
                value={form.client_name[activeTab]}
                onChange={(e) =>
                  setLocalized('client_name', activeTab, e.target.value)
                }
                className="w-full rounded-xl border border-white/12 bg-[#0a0b09] px-3.5 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>
          </div>
        </section>

        {/* Right Column: Metadata + Cover Thumbnail */}
        <section className="studio-card space-y-4 rounded-2xl p-5 lg:col-span-4">
          <h2 className="text-sm font-bold text-white">Metadata & Cover</h2>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-300">
              Slug
            </label>
            <input
              type="text"
              required
              dir="ltr"
              value={form.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              className="w-full rounded-xl border border-white/12 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#b6f04a]"
            />
            {fieldErr('slug') && (
              <p className="mt-1 text-xs text-rose-300">{fieldErr('slug')}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Category
              </label>
              <select
                required
                value={form.project_category_id}
                onChange={(e) =>
                  setForm((p) => ({ ...p, project_category_id: e.target.value }))
                }
                className="w-full rounded-xl border border-white/12 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label?.en || c.slug}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-300">
                Year
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.project_year}
                onChange={(e) =>
                  setForm((p) => ({ ...p, project_year: e.target.value }))
                }
                className="w-full rounded-xl border border-white/12 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#b6f04a]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-300">
              Live URL
            </label>
            <input
              type="url"
              dir="ltr"
              value={form.live_url}
              onChange={(e) =>
                setForm((p) => ({ ...p, live_url: e.target.value }))
              }
              placeholder="https://..."
              className="w-full rounded-xl border border-white/12 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#b6f04a]"
            />
          </div>

          {/* Cover Uploader */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
              Cover Thumbnail (PNG/JPG/WebP)
            </label>
            {thumbnailPreview && (
              <img
                src={thumbnailPreview}
                alt="Cover preview"
                className="mb-2 h-32 w-full rounded-xl border border-white/10 object-cover"
              />
            )}
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#0a0b09] px-3 py-2.5 text-xs font-medium text-zinc-300 hover:border-[#b6f04a] hover:text-[#b6f04a]">
              <Upload className="h-3.5 w-3.5" />
              <span>{thumbnailFile ? thumbnailFile.name : 'Choose Cover Image'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleThumbnailChange}
                className="hidden"
              />
            </label>
          </div>
        </section>
      </div>

      {/* 3. Interactive Chapters Builder */}
      <section className="studio-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white">
              Interactive Chapters Builder ({form.chapters.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Ordered bilingual story blocks rendered on the project case study page.
            </p>
          </div>
          <button
            type="button"
            onClick={addChapter}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1.5 text-xs font-bold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#080a08]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Chapter</span>
          </button>
        </div>

        {form.chapters.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-500">
            No chapters yet. Click &ldquo;Add Chapter&rdquo; to build a structured story.
          </p>
        ) : (
          <div className="space-y-4">
            {form.chapters.map((chapter, idx) => (
              <div
                key={chapter.id}
                className="rounded-2xl border border-white/10 bg-[#0a0b09]/85 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#b6f04a]">
                    CHAPTER {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveChapter(idx, -1)}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:border-[#b6f04a] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === form.chapters.length - 1}
                      onClick={() => moveChapter(idx, 1)}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:border-[#b6f04a] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeChapter(idx)}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:border-rose-400/50 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  dir={activeTab === 'ar' ? 'rtl' : 'ltr'}
                  className="space-y-3"
                >
                  <input
                    type="text"
                    value={chapter.title[activeTab]}
                    onChange={(e) =>
                      updateChapter(idx, 'title', activeTab, e.target.value)
                    }
                    placeholder={`Chapter title (${activeTab.toUpperCase()})`}
                    className="w-full rounded-xl border border-white/10 bg-[#11130e] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
                  />
                  <textarea
                    rows={3}
                    value={chapter.body[activeTab]}
                    onChange={(e) =>
                      updateChapter(idx, 'body', activeTab, e.target.value)
                    }
                    placeholder={`Chapter body (${activeTab.toUpperCase()})`}
                    className="w-full rounded-xl border border-white/10 bg-[#11130e] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Editorial Swiper Quote & Impact Metrics */}
      <section className="studio-card space-y-4 rounded-2xl p-5">
        <h2 className="text-sm font-bold text-white">
          Editorial Spotlight Quote &amp; Metrics ({activeTab.toUpperCase()})
        </h2>
        <div dir={activeTab === 'ar' ? 'rtl' : 'ltr'} className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="text"
            value={form.quote_author}
            onChange={(e) => setForm((p) => ({ ...p, quote_author: e.target.value }))}
            placeholder="Quote author name (e.g. Karim Nabil)"
            className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
          />
          <input
            type="text"
            value={form.quote_author_role[activeTab]}
            onChange={(e) => setLocalized('quote_author_role', activeTab, e.target.value)}
            placeholder={`Author role (${activeTab.toUpperCase()})`}
            className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
          />
          <textarea
            rows={2}
            value={form.quote[activeTab]}
            onChange={(e) => setLocalized('quote', activeTab, e.target.value)}
            placeholder={`Client quote (${activeTab.toUpperCase()})`}
            className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a] md:col-span-2"
          />
          <input
            type="text"
            value={form.metricsText[activeTab]}
            onChange={(e) => setLocalized('metricsText', activeTab, e.target.value)}
            placeholder={`Impact metrics (${activeTab.toUpperCase()}, comma-separated: +240% Speed, 99.98% Uptime)`}
            className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white outline-none focus:border-[#b6f04a] md:col-span-2"
          />
        </div>
      </section>

      {/* 5. Gallery Uploader & Reorder (Existing Projects) */}
      {!isNew && (
        <section className="studio-card rounded-2xl p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-white">
              Project Gallery ({project?.gallery?.length || 0})
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1.5 text-xs font-bold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#080a08]">
              <ImagePlus className="h-3.5 w-3.5" />
              <span>
                {uploadGallery.isPending ? 'Uploading...' : 'Upload Gallery'}
              </span>
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                onChange={handleGalleryUpload}
                className="hidden"
              />
            </label>
          </div>

          {project?.gallery?.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {project.gallery.map((img, idx) => {
                const moveGallery = async (delta) => {
                  const target = idx + delta;
                  if (target < 0 || target >= project.gallery.length) return;
                  const next = [...project.gallery];
                  const [moved] = next.splice(idx, 1);
                  next.splice(target, 0, moved);
                  try {
                    await reorderMedia.mutateAsync(next.map((m) => m.id));
                    toast.success('Gallery order saved.');
                  } catch (err) {
                    toast.error(err?.message || 'Unable to reorder gallery.');
                  }
                };

                return (
                  <div
                    key={img.id}
                    className="group relative overflow-hidden rounded-xl border border-white/10"
                  >
                    <img
                      src={img.url}
                      alt="Gallery asset"
                      className="h-28 w-full object-cover"
                    />
                    <div className="absolute start-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        disabled={idx === 0 || reorderMedia.isPending}
                        onClick={() => moveGallery(-1)}
                        aria-label="Move gallery image earlier"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-black/75 text-zinc-200 hover:text-[#b6f04a] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3 -rotate-90" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === project.gallery.length - 1 || reorderMedia.isPending}
                        onClick={() => moveGallery(1)}
                        aria-label="Move gallery image later"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-black/75 text-zinc-200 hover:text-[#b6f04a] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3 -rotate-90" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteGalleryImage(img.id)}
                      aria-label="Delete gallery image"
                      className="absolute end-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-black/75 text-rose-300 opacity-0 transition group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">No gallery images uploaded yet.</p>
          )}
        </section>
      )}

      <ConfirmDeleteModal
        open={Boolean(mediaToDelete)}
        entityType="Gallery Image"
        itemName={mediaToDelete ? `Media #${mediaToDelete}` : ''}
        warningNote="This image will be permanently deleted from storage after confirmation."
        isPending={deleteMedia.isPending}
        error={mediaDeleteError}
        onClose={() => {
          setMediaToDelete(null);
          setMediaDeleteError(null);
        }}
        onConfirm={confirmDeleteGalleryImage}
      />
    </form>
  );
}
