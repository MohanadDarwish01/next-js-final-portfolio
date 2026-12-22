import {
  createBlockId,
  DEFAULT_THEME_CONFIG,
  PROJECT_STATUSES,
} from '../schemas/project.contracts';
import { cloneData, getMockStore, simulateLatency } from './mockStore';

function slugify(text) {
  return String(text || 'untitled-project')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function makeUniqueSlug(baseSlug, projects, excludeId = null) {
  const clean = slugify(baseSlug) || 'project';
  let candidate = clean;
  let counter = 2;
  while (projects.some((p) => p.slug === candidate && p.id !== excludeId)) {
    candidate = `${clean}-${counter++}`;
  }
  return candidate;
}

/**
 * Fetch filtered, sorted, paginated projects.
 * Future API: GET /api/v1/projects
 */
export async function getProjects({
  search = '',
  categoryId = 'all',
  technology = '',
  industry = '',
  year = '',
  status = 'all',
  featured = null,
  interactiveOnly = false,
  sort = 'newest',
  page = 1,
  limit = 50,
} = {}) {
  await simulateLatency(40);
  const store = getMockStore();

  let list = store.projects.filter((project) => {
    if (status !== 'all' && project.status !== status) return false;
    if (featured !== null && project.featured !== Boolean(featured)) return false;
    if (interactiveOnly && !project.hasInteractiveDemo) return false;
    if (categoryId && categoryId !== 'all' && project.categoryId !== categoryId) return false;
    if (technology && !project.technologies.some((t) => t.toLowerCase() === technology.toLowerCase())) {
      return false;
    }
    if (industry && project.industry.toLowerCase() !== industry.toLowerCase()) return false;
    if (year && String(project.year) !== String(year)) return false;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const rev = project.publishedRevision || project.draftRevision;
      const titleEn = rev?.title?.en?.toLowerCase() || '';
      const titleAr = rev?.title?.ar?.toLowerCase() || '';
      const summaryEn = rev?.summary?.en?.toLowerCase() || '';
      const tagsMatch = (project.tags || []).some((t) => t.toLowerCase().includes(q));
      const techMatch = (project.technologies || []).some((t) => t.toLowerCase().includes(q));
      if (!titleEn.includes(q) && !titleAr.includes(q) && !summaryEn.includes(q) && !tagsMatch && !techMatch) {
        return false;
      }
    }
    return true;
  });

  if (sort === 'oldest') {
    list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else if (sort === 'title') {
    list.sort((a, b) => {
      const aTitle = (a.publishedRevision || a.draftRevision)?.title?.en || '';
      const bTitle = (b.publishedRevision || b.draftRevision)?.title?.en || '';
      return aTitle.localeCompare(bTitle);
    });
  } else if (sort === 'featured') {
    list.sort((a, b) => Number(b.featured) - Number(a.featured) || new Date(b.updatedAt) - new Date(a.updatedAt));
  } else {
    // newest
    list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  const total = list.length;
  const start = (Math.max(1, page) - 1) * limit;
  const items = cloneData(list.slice(start, start + limit));

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

/**
 * Fetch a single project by slug.
 * Public callers should keep includeDraft = false.
 * Future API: GET /api/v1/public/projects/:slug
 */
export async function getProjectBySlug(slug, { includeDraft = false } = {}) {
  await simulateLatency(30);
  const store = getMockStore();
  const project = store.projects.find((p) => p.slug === slug);
  if (!project) return null;

  if (!includeDraft && project.status !== PROJECT_STATUSES.PUBLISHED) {
    return null;
  }

  return cloneData(project);
}

/**
 * Fetch a single project by ID (for Dashboard / Builder).
 * Future API: GET /api/v1/projects/:id
 */
export async function getProjectById(id) {
  await simulateLatency(30);
  const store = getMockStore();
  const project = store.projects.find((p) => p.id === id);
  return project ? cloneData(project) : null;
}

/**
 * Get previous/next and related published projects for navigation.
 */
export async function getAdjacentProjects(slug, limitRelated = 3) {
  await simulateLatency(20);
  const store = getMockStore();
  const published = store.projects.filter((p) => p.status === PROJECT_STATUSES.PUBLISHED);
  const idx = published.findIndex((p) => p.slug === slug);

  if (idx === -1) {
    return { previous: null, next: null, related: [] };
  }

  const current = published[idx];
  const previous = idx > 0 ? cloneData(published[idx - 1]) : null;
  const next = idx < published.length - 1 ? cloneData(published[idx + 1]) : null;

  const related = cloneData(
    published
      .filter((p) => p.id !== current.id)
      .sort((a, b) => {
        const aSame = a.categoryId === current.categoryId ? 1 : 0;
        const bSame = b.categoryId === current.categoryId ? 1 : 0;
        return bSame - aSame;
      })
      .slice(0, limitRelated)
  );

  return { previous, next, related };
}

/**
 * Create a new project (optionally from a template).
 * Future API: POST /api/v1/projects
 */
export async function createProject(payload = {}) {
  await simulateLatency(80);
  const store = getMockStore();

  const id = createBlockId('proj');
  const titleEn = payload.title?.en || payload.title || 'Untitled Project';
  const titleAr = payload.title?.ar || titleEn;
  const slug = makeUniqueSlug(payload.slug || titleEn, store.projects);
  const now = new Date().toISOString();

  const template = payload.templateId
    ? store.templates.find((t) => t.id === payload.templateId)
    : null;

  const blocks = cloneData(payload.blocks || template?.blocks || []);
  const themeConfig = cloneData(payload.themeConfig || template?.themeConfig || DEFAULT_THEME_CONFIG);

  const draftRevision = {
    id: createBlockId('rev'),
    projectId: id,
    versionNumber: 1,
    kind: 'draft',
    revisionHash: createBlockId('hash'),
    title: { en: titleEn, ar: titleAr },
    summary: {
      en: payload.summary?.en || payload.summary || 'New creative project case study.',
      ar: payload.summary?.ar || payload.summary || 'دراسة حالة لمشروع إبداعي جديد.',
    },
    categoryLabel: {
      en: payload.categoryLabel?.en || 'Case Study',
      ar: payload.categoryLabel?.ar || 'دراسة حالة',
    },
    themeConfig,
    blocks,
    createdAt: now,
    updatedAt: now,
  };

  const newProject = {
    id,
    slug,
    status: PROJECT_STATUSES.DRAFT,
    featured: Boolean(payload.featured),
    categoryId: payload.categoryId || template?.categoryId || 'web',
    tags: payload.tags || ['Next.js'],
    tagsAr: payload.tagsAr || ['Next.js'],
    technologies: payload.technologies || ['Next.js', 'React'],
    industry: payload.industry || 'Digital Product',
    year: payload.year || new Date().getFullYear(),
    coverImage: payload.coverImage || template?.coverImage || '/images/portfolio/ui-design-system.png',
    hasInteractiveDemo: blocks.some((b) => b.type === 'website_embed'),
    demoUrl: null,
    publishedRevision: null,
    draftRevision,
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
  };

  store.projects.unshift(newProject);
  store.revisions[id] = [
    {
      id: createBlockId('snap'),
      projectId: id,
      versionNumber: 1,
      kind: 'snapshot',
      note: template ? `Created from template: ${template.name.en}` : 'Initial draft created',
      author: 'Portfolio Owner',
      createdAt: now,
      snapshot: cloneData(draftRevision),
    },
  ];

  return cloneData(newProject);
}

/**
 * Update project metadata (slug, category, featured, tags, coverImage, status).
 * Future API: PATCH /api/v1/projects/:id
 */
export async function updateProject(id, updates = {}) {
  await simulateLatency(60);
  const store = getMockStore();
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error('Project not found');

  const current = store.projects[idx];
  const nextSlug = updates.slug
    ? makeUniqueSlug(updates.slug, store.projects, id)
    : current.slug;

  const updated = {
    ...current,
    ...updates,
    slug: nextSlug,
    updatedAt: new Date().toISOString(),
  };

  store.projects[idx] = updated;
  return cloneData(updated);
}

/**
 * Delete a project.
 * Future API: DELETE /api/v1/projects/:id
 */
export async function deleteProject(id) {
  await simulateLatency(60);
  const store = getMockStore();
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error('Project not found');

  store.projects.splice(idx, 1);
  delete store.revisions[id];
  return { deleted: true, id };
}

/**
 * Duplicate an existing project into a new Draft.
 * Future API: POST /api/v1/projects/:id/duplicate
 */
export async function duplicateProject(id) {
  await simulateLatency(80);
  const store = getMockStore();
  const source = store.projects.find((p) => p.id === id);
  if (!source) throw new Error('Source project not found');

  const sourceRev = source.draftRevision || source.publishedRevision;
  return createProject({
    title: {
      en: `${sourceRev.title.en} (Copy)`,
      ar: `${sourceRev.title.ar} (نسخة)`,
    },
    summary: sourceRev.summary,
    categoryId: source.categoryId,
    categoryLabel: sourceRev.categoryLabel,
    tags: cloneData(source.tags),
    technologies: cloneData(source.technologies),
    industry: source.industry,
    year: source.year,
    coverImage: source.coverImage,
    themeConfig: cloneData(sourceRev.themeConfig),
    blocks: cloneData(sourceRev.blocks),
  });
}

/**
 * Save draft revision with optimistic concurrency check.
 * Future API: PUT /api/v1/projects/:id/draft
 */
export async function saveDraft(id, draftPayload, { expectedRevisionHash } = {}) {
  await simulateLatency(70);
  const store = getMockStore();
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error('Project not found');

  const project = store.projects[idx];
  if (
    expectedRevisionHash &&
    project.draftRevision?.revisionHash &&
    project.draftRevision.revisionHash !== expectedRevisionHash
  ) {
    return {
      conflict: true,
      revision: cloneData(project.draftRevision),
    };
  }

  const now = new Date().toISOString();
  const nextRevision = {
    ...project.draftRevision,
    ...cloneData(draftPayload),
    kind: 'draft',
    versionNumber: (project.draftRevision?.versionNumber || 1) + 1,
    revisionHash: createBlockId('hash'),
    updatedAt: now,
  };

  project.draftRevision = nextRevision;
  project.hasInteractiveDemo = (nextRevision.blocks || []).some((b) => b.type === 'website_embed');
  project.updatedAt = now;

  return {
    conflict: false,
    revision: cloneData(nextRevision),
    project: cloneData(project),
  };
}

/**
 * Atomically promote draftRevision to publishedRevision.
 * Future API: POST /api/v1/projects/:id/publish
 */
export async function publishProject(id, note = 'Published project update') {
  await simulateLatency(90);
  const store = getMockStore();
  const project = store.projects.find((p) => p.id === id);
  if (!project) throw new Error('Project not found');

  const now = new Date().toISOString();
  const nextVersion = (project.publishedRevision?.versionNumber || 0) + 1;
  const publishedRevision = {
    ...cloneData(project.draftRevision),
    id: createBlockId('rev_pub'),
    kind: 'published',
    versionNumber: nextVersion,
    updatedAt: now,
  };

  project.publishedRevision = publishedRevision;
  project.status = PROJECT_STATUSES.PUBLISHED;
  project.publishedAt = now;
  project.updatedAt = now;
  project.hasInteractiveDemo = (publishedRevision.blocks || []).some(
    (b) => b.type === 'website_embed'
  );

  if (!store.revisions[id]) store.revisions[id] = [];
  store.revisions[id].unshift({
    id: createBlockId('snap'),
    projectId: id,
    versionNumber: nextVersion,
    kind: 'published',
    note,
    author: 'Portfolio Owner',
    createdAt: now,
    snapshot: cloneData(publishedRevision),
  });

  return cloneData(project);
}

/**
 * Unpublish a project (keeps draft intact).
 * Future API: POST /api/v1/projects/:id/unpublish
 */
export async function unpublishProject(id) {
  await simulateLatency(60);
  const store = getMockStore();
  const project = store.projects.find((p) => p.id === id);
  if (!project) throw new Error('Project not found');

  project.status = PROJECT_STATUSES.DRAFT;
  project.updatedAt = new Date().toISOString();
  return cloneData(project);
}

/**
 * Fetch version history snapshots for a project.
 * Future API: GET /api/v1/projects/:id/revisions
 */
export async function getProjectRevisions(projectId) {
  await simulateLatency(40);
  const store = getMockStore();
  return cloneData(store.revisions[projectId] || []);
}

/**
 * Restore an older revision into a new draft revision (non-destructive).
 * Future API: POST /api/v1/projects/:id/revisions/:revId/restore
 */
export async function restoreProjectRevision(projectId, revisionId) {
  await simulateLatency(70);
  const store = getMockStore();
  const project = store.projects.find((p) => p.id === projectId);
  if (!project) throw new Error('Project not found');

  const revisions = store.revisions[projectId] || [];
  const target = revisions.find((r) => r.id === revisionId);
  if (!target) throw new Error('Revision not found');

  const now = new Date().toISOString();
  const restoredDraft = {
    ...cloneData(target.snapshot),
    id: createBlockId('rev_draft'),
    kind: 'draft',
    versionNumber: (project.draftRevision?.versionNumber || 1) + 1,
    revisionHash: createBlockId('hash'),
    updatedAt: now,
  };

  project.draftRevision = restoredDraft;
  project.updatedAt = now;
  return cloneData(restoredDraft);
}

export async function getCategories() {
  await simulateLatency(20);
  return cloneData(getMockStore().categories);
}

export async function getTags() {
  await simulateLatency(20);
  return cloneData(getMockStore().tags);
}
