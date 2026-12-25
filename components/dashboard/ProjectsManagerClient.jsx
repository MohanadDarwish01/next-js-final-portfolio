'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  Edit3,
  LayoutGrid,
  List,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  useAdminProjectCategories,
  useAdminProjects,
  useDeleteProject,
  useReorderProjects,
  useToggleProjectFeatured,
} from '@/lib/dashboard-api/hooks';
import { useDashboardLocale } from './i18n';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const TEMPLATES = [
  { id: 'all', label: 'All Templates' },
  { id: 'case_study', label: 'Case Study' },
  { id: 'photoshoot', label: 'Photoshoot' },
  { id: 'social_media', label: 'Social Media' },
  { id: 'branding', label: 'Branding' },
];

const HOME_SWIPER_CAP = 6;

function LocaleBadges({ project }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
          project.has_en
            ? 'border-[#b6f04a]/35 bg-[#b6f04a]/10 text-[#b6f04a]'
            : 'border-amber-400/35 bg-amber-500/10 text-amber-300'
        }`}
      >
        {project.has_en ? 'EN ✓' : 'EN Pending'}
      </span>
      <span
        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
          project.has_ar
            ? 'border-[#b6f04a]/35 bg-[#b6f04a]/10 text-[#b6f04a]'
            : 'border-amber-400/35 bg-amber-500/10 text-amber-300'
        }`}
      >
        {project.has_ar ? 'AR ✓' : 'AR Pending'}
      </span>
    </div>
  );
}

export default function ProjectsManagerClient() {
  const { lang } = useDashboardLocale();
  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [template, setTemplate] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const { data: projectsRes, isLoading, isError, error } = useAdminProjects();
  const { data: categoriesRes } = useAdminProjectCategories();
  const toggleFeatured = useToggleProjectFeatured();
  const reorderProjects = useReorderProjects();
  const deleteProject = useDeleteProject();

  const projects = useMemo(() => projectsRes?.data || [], [projectsRes]);
  const categories = useMemo(() => categoriesRes?.data || [], [categoriesRes]);

  const featuredProjects = useMemo(
    () =>
      projects
        .filter((p) => p.featured)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (
        categoryId !== 'all' &&
        String(project.project_category_id) !== String(categoryId)
      ) {
        return false;
      }
      if (template !== 'all' && (project.template_type || 'case_study') !== template) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        project.slug,
        project.title?.en,
        project.title?.ar,
        project.description?.en,
        project.description?.ar,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, categoryId, template, search]);

  const handleToggleFeatured = async (project) => {
    try {
      await toggleFeatured.mutateAsync(project.id);
      toast.success(
        project.featured
          ? 'Removed from Home Swiper.'
          : 'Added to Home Swiper Spotlight.'
      );
    } catch (err) {
      toast.error(err?.errors?.featured?.[0] || err?.message || 'Update failed.');
    }
  };

  const handleMoveSpotlight = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= featuredProjects.length) return;

    const reorderedFeatured = [...featuredProjects];
    const [moved] = reorderedFeatured.splice(index, 1);
    reorderedFeatured.splice(targetIdx, 0, moved);

    const nonFeaturedIds = projects
      .filter((p) => !p.featured)
      .map((p) => p.id);
    const fullIds = [...reorderedFeatured.map((p) => p.id), ...nonFeaturedIds];

    try {
      await reorderProjects.mutateAsync(fullIds);
      toast.success('Spotlight order updated.');
    } catch (err) {
      toast.error(err?.message || 'Unable to reorder projects.');
    }
  };

  const handleDelete = (project) => {
    setDeleteError(null);
    setDeleteTarget(project);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteProject.mutateAsync(deleteTarget.id);
      toast.success('Project deleted.');
      setDeleteTarget(null);
    } catch (err) {
      const msg = err?.message || 'Delete failed.';
      setDeleteError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Projects Manager
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Curate your Homepage Spotlight Swiper, adaptive templates, and bilingual case studies.
          </p>
        </div>

        <Link
          href="/dashboard/projects/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[#b6f04a] px-4 py-2.5 text-xs font-bold text-[#080a08] shadow-[0_0_24px_-6px_rgba(182,240,74,0.85)] transition hover:bg-[#c8f76c]"
        >
          <Plus className="h-4 w-4" />
          <span>New Project</span>
        </Link>
      </div>

      {isError && (
        <div className="studio-card rounded-2xl border-rose-500/35 p-4 text-xs text-rose-200">
          {error?.message || 'Unable to load projects.'}
        </div>
      )}

      {/* Homepage Spotlight Swiper Strip */}
      <section className="studio-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#b6f04a]" />
            <h2 className="text-sm font-bold text-white">
              Homepage Spotlight Swiper
            </h2>
          </div>
          <span
            className={`rounded-full border px-3 py-0.5 font-mono text-xs font-bold ${
              featuredProjects.length >= HOME_SWIPER_CAP
                ? 'border-amber-400/40 bg-amber-500/10 text-amber-300'
                : 'border-[#b6f04a]/40 bg-[#b6f04a]/10 text-[#b6f04a]'
            }`}
          >
            {featuredProjects.length} / {HOME_SWIPER_CAP} slots
          </span>
        </div>

        {featuredProjects.length === 0 ? (
          <p className="text-xs text-zinc-500">
            No featured projects selected. Star any project below to pin it to the homepage swiper.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project, idx) => (
              <div
                key={project.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#b6f04a]/25 bg-[#0a0b09]/90 p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#b6f04a]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="truncate text-xs font-semibold text-white">
                      {project.title?.[lang] || project.title?.en}
                    </p>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-zinc-500">
                    {project.template_type || 'case_study'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0 || reorderProjects.isPending}
                    onClick={() => handleMoveSpotlight(idx, -1)}
                    aria-label="Move earlier"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:border-[#b6f04a] hover:text-[#b6f04a] disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    disabled={
                      idx === featuredProjects.length - 1 ||
                      reorderProjects.isPending
                    }
                    onClick={() => handleMoveSpotlight(idx, 1)}
                    aria-label="Move later"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:border-[#b6f04a] hover:text-[#b6f04a] disabled:opacity-30"
                  >
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(project)}
                    aria-label="Remove from spotlight"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#b6f04a]/35 bg-[#b6f04a]/10 text-[#b6f04a] hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Star className="h-3.5 w-3.5 fill-current" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Filter Bar */}
      <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects (EN / AR / slug)..."
            className="w-full rounded-xl border border-white/10 bg-[#0a0b09] py-2 ps-9 pe-3 text-xs text-white outline-none focus:border-[#b6f04a]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#b6f04a]"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label?.[lang] || cat.label?.en || cat.slug}
              </option>
            ))}
          </select>

          <select
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0a0b09] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#b6f04a]"
          >
            {TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.label}
              </option>
            ))}
          </select>

          <div className="flex items-center rounded-xl border border-white/10 bg-[#0a0b09] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`cursor-pointer rounded-lg p-1.5 ${
                viewMode === 'grid'
                  ? 'bg-[#b6f04a] text-[#080a08]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`cursor-pointer rounded-lg p-1.5 ${
                viewMode === 'table'
                  ? 'bg-[#b6f04a] text-[#080a08]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Archive */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-white/8 bg-[#11130e]"
            />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="studio-card rounded-2xl p-10 text-center text-sm text-zinc-400">
          No projects match the current filters.
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="studio-card flex flex-col justify-between rounded-2xl p-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] uppercase text-zinc-300">
                    {project.template_type || 'case_study'}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      project.is_published
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-zinc-700/40 text-zinc-400'
                    }`}
                  >
                    {project.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">
                    {project.title?.[lang] || project.title?.en}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                    {project.description?.[lang] || project.description?.en}
                  </p>
                </div>

                <LocaleBadges project={project} />
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-3">
                <button
                  type="button"
                  onClick={() => handleToggleFeatured(project)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    project.featured
                      ? 'border-[#b6f04a]/45 bg-[#b6f04a]/15 text-[#b6f04a]'
                      : 'border-white/10 text-zinc-400 hover:border-[#b6f04a]/40 hover:text-white'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${project.featured ? 'fill-current' : ''}`}
                  />
                  <span>{project.featured ? 'Featured' : 'Feature'}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/dashboard/projects/${project.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:border-[#b6f04a] hover:text-[#b6f04a]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(project)}
                    aria-label="Delete project"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:border-rose-400/50 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="studio-card overflow-x-auto rounded-2xl">
          <table className="w-full text-start text-xs">
            <thead className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3 text-start">Project</th>
                <th className="px-4 py-3 text-start">Template</th>
                <th className="px-4 py-3 text-start">Locales</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {filteredProjects.map((project) => (
                <tr key={project.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">
                      {project.title?.[lang] || project.title?.en}
                    </p>
                    <p className="font-mono text-[10px] text-zinc-500">
                      /{project.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-zinc-300">
                    {project.template_type || 'case_study'}
                  </td>
                  <td className="px-4 py-3">
                    <LocaleBadges project={project} />
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        project.is_published
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-zinc-700/40 text-zinc-400'
                      }`}
                    >
                      {project.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(project)}
                        className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border ${
                          project.featured
                            ? 'border-[#b6f04a]/45 bg-[#b6f04a]/15 text-[#b6f04a]'
                            : 'border-white/10 text-zinc-400'
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${project.featured ? 'fill-current' : ''}`}
                        />
                      </button>
                      <Link
                        href={`/dashboard/projects/${project.id}`}
                        className="rounded-lg border border-white/10 px-2.5 py-1 text-zinc-200 hover:border-[#b6f04a] hover:text-[#b6f04a]"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:border-rose-400/50 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        entityType="Project"
        itemName={
          deleteTarget?.title?.[lang] ||
          deleteTarget?.title?.en ||
          deleteTarget?.slug ||
          ''
        }
        warningNote="Deleting this project removes it from your portfolio archive and Home Swiper."
        isPending={deleteProject.isPending}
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
