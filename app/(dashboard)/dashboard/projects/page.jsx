'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Copy,
  Edit3,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  createProject,
  deleteProject,
  duplicateProject,
  getProjects,
  publishProject,
  unpublishProject,
} from '@/features/projects/services/projects.service';
import { getTemplates } from '@/features/templates/services/templates.service';
import { adaptProjectsToCards } from '@/features/projects/adapters/portfolio.adapter';

export default function DashboardProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('tpl_blank');

  const load = useCallback(async () => {
    const [projRes, tplRes] = await Promise.all([
      getProjects({ search, status: statusFilter, limit: 100 }),
      getTemplates(),
    ]);
    setProjects(adaptProjectsToCards(projRes.items, 'en'));
    setTemplates(tplRes);
  }, [search, statusFilter]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getProjects({ search, status: statusFilter, limit: 100 }),
      getTemplates(),
    ]).then(([projRes, tplRes]) => {
      if (!cancelled) {
        setProjects(adaptProjectsToCards(projRes.items, 'en'));
        setTemplates(tplRes);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [search, statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const created = await createProject({
      title: newTitle.trim() || 'Untitled Case Study',
      templateId: selectedTemplateId,
    });
    toast.success('Project created (simulated)');
    setShowCreateModal(false);
    setNewTitle('');
    router.push(`/dashboard/projects/${created.id}/edit`);
  };

  const handleDuplicate = async (id) => {
    await duplicateProject(id);
    toast.success('Project duplicated as draft');
    await load();
  };

  const handleTogglePublish = async (project) => {
    if (project.status === 'published') {
      await unpublishProject(project.id);
      toast.success('Project unpublished (now Draft)');
    } else {
      await publishProject(project.id);
      toast.success('Project published (simulated)');
    }
    await load();
  };

  const handleDelete = async (project) => {
    await deleteProject(project.id);
    toast.success(`Deleted "${project.title}"`);
    await load();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Projects Management</h1>
          <p className="text-sm text-zinc-400">
            Create, duplicate, publish, and open projects in the Visual Builder.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#b6f04a] px-5 py-2.5 text-xs font-bold text-[#0a0c0a] hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          <span>Create Project</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#101410] p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2 pe-3 ps-9 text-xs text-white focus:border-[#b6f04a] focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5">
          {['all', 'published', 'draft'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold capitalize ${
                statusFilter === st ? 'bg-[#b6f04a] text-[#0a0c0a]' : 'bg-white/5 text-zinc-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101410]">
        <div className="divide-y divide-white/8">
          {projects.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.title} className="h-12 w-20 rounded-xl object-cover" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-white">{p.title}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        p.status === 'published'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    /{p.slug} · {p.category}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/dashboard/projects/${p.id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#b6f04a] px-3.5 py-1.5 text-xs font-bold text-[#0a0c0a]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Builder</span>
                </Link>
                <button
                  type="button"
                  onClick={() => handleTogglePublish(p)}
                  className="rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
                >
                  {p.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicate(p.id)}
                  aria-label="Duplicate project"
                  className="rounded-xl border border-white/12 p-1.5 text-zinc-300 hover:text-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <Link
                  href={`/projects/${p.slug}`}
                  target="_blank"
                  aria-label="Open public page"
                  className="rounded-xl border border-white/12 p-1.5 text-zinc-300 hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  aria-label="Delete project"
                  className="rounded-xl border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create New Project"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleCreate}
            className="w-full max-w-2xl space-y-5 rounded-3xl border border-white/15 bg-[#0d110d] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-base font-bold text-white">Create New Project</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-full p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Project Title</span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Fintech Mobile Wallet"
                className="w-full rounded-xl border border-white/12 bg-black/40 px-4 py-2.5 text-sm text-white focus:border-[#b6f04a] focus:outline-none"
              />
            </label>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-zinc-300">Start from Template</span>
              <div className="grid max-h-60 gap-2.5 overflow-y-auto sm:grid-cols-2">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`rounded-xl border p-3 text-start transition-colors ${
                      selectedTemplateId === tpl.id
                        ? 'border-[#b6f04a] bg-[#b6f04a]/10'
                        : 'border-white/10 bg-black/30 hover:border-white/25'
                    }`}
                  >
                    <p className="text-xs font-bold text-white">{tpl.name.en}</p>
                    <p className="mt-1 line-clamp-2 text-[11px] text-zinc-400">
                      {tpl.description.en}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#b6f04a] px-5 py-2 text-xs font-bold text-[#0a0c0a]"
              >
                Create & Open Builder
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
