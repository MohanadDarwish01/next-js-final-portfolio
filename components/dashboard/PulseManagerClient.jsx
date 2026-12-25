'use client';

import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Newspaper,
  Plus,
  Save,
  Search,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  useAdminNews,
  useAdminNewsCategories,
  useCreateNewsCategory,
  useCreateNewsPost,
  useDeleteNewsCategory,
  useDeleteNewsPost,
  useReorderNewsCategories,
  useToggleNewsPublish,
  useUpdateNewsPost,
} from '@/lib/dashboard-api/hooks';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const VISUAL_TYPES = ['timeline', 'tokens', 'motion', 'architecture', 'studio'];

const EMPTY_POST = {
  id: null,
  news_category_id: '',
  slug: '',
  issue: '06',
  title: { en: '', ar: '' },
  excerpt: { en: '', ar: '' },
  bodyText: { en: '', ar: '' },
  tagsText: { en: '', ar: '' },
  visual_type: 'timeline',
  visual_code: 'SEQ // 06',
  read_time_minutes: 4,
  external_href: '',
  is_published: true,
};

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function PulseManagerClient() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editorLang, setEditorLang] = useState('en');

  // Category quick-add
  const [newCat, setNewCat] = useState({ slug: '', en: '', ar: '' });

  // Post editor state
  const [showEditor, setShowEditor] = useState(false);
  const [postForm, setPostForm] = useState(EMPTY_POST);
  const [coverFile, setCoverFile] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [deleteDialog, setDeleteDialog] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const catsQuery = useAdminNewsCategories();
  const postsQuery = useAdminNews();
  const createCat = useCreateNewsCategory();
  const deleteCat = useDeleteNewsCategory();
  const reorderCats = useReorderNewsCategories();
  const createPost = useCreateNewsPost();
  const updatePost = useUpdateNewsPost();
  const deletePost = useDeleteNewsPost();
  const togglePublish = useToggleNewsPublish();

  const categories = useMemo(() => catsQuery.data?.data || [], [catsQuery.data]);
  const posts = useMemo(() => postsQuery.data?.data || [], [postsQuery.data]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (categoryFilter !== 'all' && String(p.news_category_id) !== String(categoryFilter)) {
        return false;
      }
      if (statusFilter === 'published' && !p.is_published) return false;
      if (statusFilter === 'draft' && p.is_published) return false;
      if (!q) return true;
      return [p.slug, p.title?.en, p.title?.ar, p.excerpt?.en, p.excerpt?.ar]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [posts, search, categoryFilter, statusFilter]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await createCat.mutateAsync({
        slug: newCat.slug || slugify(newCat.en),
        label: { en: newCat.en, ar: newCat.ar || newCat.en },
        singular_label: { en: newCat.en, ar: newCat.ar || newCat.en },
      });
      toast.success('Category added.');
      setNewCat({ slug: '', en: '', ar: '' });
    } catch (err) {
      toast.error(err?.message || 'Unable to add category.');
    }
  };

  const handleMoveCategory = async (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    try {
      await reorderCats.mutateAsync(next.map((c) => c.id));
      toast.success('Categories reordered.');
    } catch (err) {
      toast.error(err?.message || 'Reorder failed.');
    }
  };

  const openNewPost = () => {
    setFormErrors({});
    setCoverFile(null);
    setPostForm({
      ...EMPTY_POST,
      news_category_id: categories[0]?.id ? String(categories[0].id) : '',
      issue: String(posts.length + 1).padStart(2, '0'),
    });
    setShowEditor(true);
  };

  const openEditPost = (post) => {
    setFormErrors({});
    setCoverFile(null);
    setPostForm({
      id: post.id,
      news_category_id: String(post.news_category_id || ''),
      slug: post.slug || '',
      issue: post.issue || '01',
      title: { en: post.title?.en || '', ar: post.title?.ar || '' },
      excerpt: { en: post.excerpt?.en || '', ar: post.excerpt?.ar || '' },
      bodyText: {
        en: Array.isArray(post.body?.en) ? post.body.en.join('\n\n') : '',
        ar: Array.isArray(post.body?.ar) ? post.body.ar.join('\n\n') : '',
      },
      tagsText: {
        en: Array.isArray(post.tags?.en) ? post.tags.en.join(', ') : '',
        ar: Array.isArray(post.tags?.ar) ? post.tags.ar.join(', ') : '',
      },
      visual_type: post.visual_type || 'timeline',
      visual_code: post.visual_code || '',
      read_time_minutes: post.read_time_minutes || 3,
      external_href: post.external_href || '',
      is_published: Boolean(post.is_published),
    });
    setShowEditor(true);
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type === 'image/svg+xml') {
      toast.error('SVG uploads are rejected for security reasons.');
      e.target.value = '';
      return;
    }
    setCoverFile(file);
  };

  const handleSavePost = async (e) => {
    e.preventDefault();
    setFormErrors({});

    const bodyEn = postForm.bodyText.en.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    const bodyAr = postForm.bodyText.ar.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    const tagsEn = postForm.tagsText.en.split(',').map((s) => s.trim()).filter(Boolean);
    const tagsAr = postForm.tagsText.ar.split(',').map((s) => s.trim()).filter(Boolean);

    let payload;
    if (coverFile) {
      const fd = new FormData();
      fd.append('news_category_id', String(postForm.news_category_id));
      fd.append('slug', postForm.slug);
      fd.append('issue', postForm.issue);
      fd.append('title[en]', postForm.title.en);
      fd.append('title[ar]', postForm.title.ar);
      fd.append('excerpt[en]', postForm.excerpt.en);
      fd.append('excerpt[ar]', postForm.excerpt.ar);
      bodyEn.forEach((p, i) => fd.append(`body[en][${i}]`, p));
      bodyAr.forEach((p, i) => fd.append(`body[ar][${i}]`, p));
      tagsEn.forEach((t, i) => fd.append(`tags[en][${i}]`, t));
      tagsAr.forEach((t, i) => fd.append(`tags[ar][${i}]`, t));
      fd.append('visual_type', postForm.visual_type);
      if (postForm.visual_code) fd.append('visual_code', postForm.visual_code);
      fd.append('read_time_minutes', String(postForm.read_time_minutes || 3));
      if (postForm.external_href) fd.append('external_href', postForm.external_href);
      fd.append('is_published', postForm.is_published ? '1' : '0');
      fd.append('cover', coverFile);
      payload = fd;
    } else {
      payload = {
        news_category_id: Number(postForm.news_category_id),
        slug: postForm.slug,
        issue: postForm.issue,
        title: postForm.title,
        excerpt: postForm.excerpt,
        body: { en: bodyEn, ar: bodyAr },
        tags: { en: tagsEn, ar: tagsAr },
        visual_type: postForm.visual_type,
        visual_code: postForm.visual_code || null,
        read_time_minutes: Number(postForm.read_time_minutes) || 3,
        external_href: postForm.external_href || null,
        is_published: postForm.is_published,
      };
    }

    try {
      if (postForm.id) {
        await updatePost.mutateAsync({ id: postForm.id, payload });
        toast.success('Pulse post updated!');
      } else {
        await createPost.mutateAsync(payload);
        toast.success('Pulse post created!');
      }
      setShowEditor(false);
    } catch (err) {
      if (err?.errors) setFormErrors(err.errors);
      toast.error(err?.message || 'Validation failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Pulse &amp; News Manager
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage bilingual creative drops, categories, covers, and publishing status.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewPost}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2.5 text-xs font-bold text-[#080a08] shadow-[0_0_24px_-6px_rgba(182,240,74,0.85)] hover:bg-[#c8f76c]"
        >
          <Plus className="h-4 w-4" />
          <span>New Pulse Post</span>
        </button>
      </div>

      {/* Categories Quick-Manager */}
      <section className="studio-card rounded-2xl p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
          <Tag className="h-4 w-4 text-[#b6f04a]" />
          <span>Pulse Categories ({categories.length})</span>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {categories.map((cat, idx) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 text-xs"
            >
              <span className="font-semibold text-white">
                {cat.label?.en || cat.slug}
              </span>
              <span className="text-zinc-500">/ {cat.label?.ar}</span>
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleMoveCategory(idx, -1)}
                className="cursor-pointer text-zinc-400 hover:text-[#b6f04a] disabled:opacity-30"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                disabled={idx === categories.length - 1}
                onClick={() => handleMoveCategory(idx, 1)}
                className="cursor-pointer text-zinc-400 hover:text-[#b6f04a] disabled:opacity-30"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteError(null);
                  setDeleteDialog({
                    kind: 'category',
                    id: cat.id,
                    entityType: 'Pulse Category',
                    itemName: cat.label?.en || cat.slug,
                    warningNote:
                      'Categories with existing posts cannot be deleted until their posts are reassigned.',
                  });
                }}
                className="cursor-pointer text-zinc-500 hover:text-rose-300"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddCategory} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            required
            value={newCat.en}
            onChange={(e) => setNewCat((p) => ({ ...p, en: e.target.value }))}
            placeholder="Label EN (e.g. Case Notes)"
            className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 text-xs text-white outline-none focus:border-[#b6f04a]"
          />
          <input
            type="text"
            dir="rtl"
            value={newCat.ar}
            onChange={(e) => setNewCat((p) => ({ ...p, ar: e.target.value }))}
            placeholder="الاسم بالعربية"
            className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-1.5 text-xs text-white outline-none focus:border-[#b6f04a]"
          />
          <button
            type="submit"
            disabled={createCat.isPending}
            className="cursor-pointer rounded-xl border border-[#b6f04a]/40 bg-[#b6f04a]/10 px-3 py-1.5 text-xs font-bold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#080a08]"
          >
            + Add Category
          </button>
        </form>
      </section>

      {/* Post Editor Panel */}
      {showEditor && (
        <form
          onSubmit={handleSavePost}
          className="studio-card space-y-4 rounded-2xl border-[#b6f04a]/35 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <h2 className="text-sm font-bold text-white">
              {postForm.id ? 'Edit Pulse Post' : 'Create Pulse Post'}
            </h2>
            <div className="flex items-center gap-2">
              <div className="flex rounded-full border border-white/10 bg-[#0a0b09] p-0.5">
                {['en', 'ar'].map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setEditorLang(l)}
                    className={`cursor-pointer rounded-full px-3 py-0.5 font-mono text-[11px] font-bold uppercase ${
                      editorLang === l
                        ? 'bg-[#b6f04a] text-[#080a08]'
                        : 'text-zinc-400'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {Object.keys(formErrors).length > 0 && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 font-mono text-[11px] text-rose-200">
              {Object.entries(formErrors).map(([k, v]) => (
                <p key={k}>
                  {k}: {Array.isArray(v) ? v[0] : v}
                </p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              type="text"
              required
              dir="ltr"
              value={postForm.slug}
              onChange={(e) => setPostForm((p) => ({ ...p, slug: e.target.value }))}
              placeholder="post-slug"
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white"
            />
            <select
              required
              value={postForm.news_category_id}
              onChange={(e) =>
                setPostForm((p) => ({ ...p, news_category_id: e.target.value }))
              }
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label?.en || c.slug}
                </option>
              ))}
            </select>
            <select
              value={postForm.visual_type}
              onChange={(e) =>
                setPostForm((p) => ({ ...p, visual_type: e.target.value }))
              }
              className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 font-mono text-xs text-white"
            >
              {VISUAL_TYPES.map((vt) => (
                <option key={vt} value={vt}>
                  {vt}
                </option>
              ))}
            </select>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#0a0b09] px-3 py-2 text-xs text-zinc-300 hover:border-[#b6f04a]">
              <Upload className="h-3.5 w-3.5" />
              <span className="truncate">
                {coverFile ? coverFile.name : 'Cover (PNG/JPG/WebP)'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleCoverChange}
                className="hidden"
              />
            </label>
          </div>

          <div dir={editorLang === 'ar' ? 'rtl' : 'ltr'} className="space-y-3">
            <input
              type="text"
              required
              value={postForm.title[editorLang]}
              onChange={(e) => {
                const v = e.target.value;
                setPostForm((p) => ({
                  ...p,
                  title: { ...p.title, [editorLang]: v },
                  slug: !p.id && editorLang === 'en' && !p.slug ? slugify(v) : p.slug,
                }));
              }}
              placeholder={`Title (${editorLang.toUpperCase()})`}
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3.5 py-2 text-sm text-white outline-none focus:border-[#b6f04a]"
            />
            <textarea
              rows={2}
              required
              value={postForm.excerpt[editorLang]}
              onChange={(e) =>
                setPostForm((p) => ({
                  ...p,
                  excerpt: { ...p.excerpt, [editorLang]: e.target.value },
                }))
              }
              placeholder={`Summary / Excerpt (${editorLang.toUpperCase()})`}
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3.5 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
            />
            <textarea
              rows={4}
              required
              value={postForm.bodyText[editorLang]}
              onChange={(e) =>
                setPostForm((p) => ({
                  ...p,
                  bodyText: { ...p.bodyText, [editorLang]: e.target.value },
                }))
              }
              placeholder={`Body paragraphs separated by blank lines (${editorLang.toUpperCase()})`}
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3.5 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
            />
            <input
              type="text"
              required
              value={postForm.tagsText[editorLang]}
              onChange={(e) =>
                setPostForm((p) => ({
                  ...p,
                  tagsText: { ...p.tagsText, [editorLang]: e.target.value },
                }))
              }
              placeholder={`Tags comma-separated (${editorLang.toUpperCase()})`}
              className="w-full rounded-xl border border-white/10 bg-[#0a0b09] px-3.5 py-2 text-xs text-white outline-none focus:border-[#b6f04a]"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={postForm.is_published}
                onChange={(e) =>
                  setPostForm((p) => ({ ...p, is_published: e.target.checked }))
                }
                className="accent-[#b6f04a]"
              />
              <span>Published</span>
            </label>

            <button
              type="submit"
              disabled={createPost.isPending || updatePost.isPending}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2 text-xs font-bold text-[#080a08] hover:bg-[#c8f76c]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Post</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar & Posts List */}
      <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pulse posts..."
            className="w-full rounded-xl border border-white/10 bg-[#0a0b09] py-2 ps-9 pe-3 text-xs text-white outline-none focus:border-[#b6f04a]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-zinc-200"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label?.en || c.slug}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-zinc-200"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {postsQuery.isLoading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-[#11130e]" />
        ) : filteredPosts.length === 0 ? (
          <div className="studio-card rounded-2xl p-10 text-center text-sm text-zinc-400">
            No pulse posts match your filters.
          </div>
        ) : (
          filteredPosts.map((post) => (
            <article
              key={post.id}
              className="studio-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Newspaper className="h-4 w-4 text-[#b6f04a]" />
                  <h3 className="text-sm font-bold text-white">
                    {post.title?.en || post.slug}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                      post.has_en
                        ? 'bg-[#b6f04a]/15 text-[#b6f04a]'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {post.has_en ? 'EN ✓' : 'EN Pending'}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                      post.has_ar
                        ? 'bg-[#b6f04a]/15 text-[#b6f04a]'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {post.has_ar ? 'AR ✓' : 'AR Pending'}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-zinc-400">
                  {post.excerpt?.en}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await togglePublish.mutateAsync(post.id);
                    toast.success(post.is_published ? 'Moved to draft.' : 'Published!');
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    post.is_published
                      ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                      : 'border-white/10 text-zinc-400'
                  }`}
                >
                  {post.is_published ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                  <span>{post.is_published ? 'Published' : 'Draft'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openEditPost(post)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-zinc-200 hover:border-[#b6f04a] hover:text-[#b6f04a]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDeleteError(null);
                    setDeleteDialog({
                      kind: 'post',
                      id: post.id,
                      entityType: 'Pulse Post',
                      itemName: post.title?.en || post.slug,
                      warningNote:
                        'Deleting this pulse post removes it and its cover image from your portfolio feed.',
                    });
                  }}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:border-rose-400/50 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteDialog)}
        entityType={deleteDialog?.entityType || 'Item'}
        itemName={deleteDialog?.itemName || ''}
        warningNote={deleteDialog?.warningNote}
        isPending={deleteCat.isPending || deletePost.isPending}
        error={deleteError}
        onClose={() => {
          setDeleteDialog(null);
          setDeleteError(null);
        }}
        onConfirm={async () => {
          if (!deleteDialog) return;
          setDeleteError(null);
          try {
            if (deleteDialog.kind === 'category') {
              await deleteCat.mutateAsync(deleteDialog.id);
              toast.success('Category deleted.');
            } else {
              await deletePost.mutateAsync(deleteDialog.id);
              toast.success('Post deleted.');
            }
            setDeleteDialog(null);
          } catch (err) {
            const msg = err?.message || 'Unable to delete item.';
            setDeleteError(msg);
            toast.error(msg);
          }
        }}
      />
    </div>
  );
}
