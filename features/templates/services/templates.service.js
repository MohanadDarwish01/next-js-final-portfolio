import { createBlockId, DEFAULT_THEME_CONFIG } from '@/features/projects/schemas/project.contracts';
import { cloneData, getMockStore, simulateLatency } from '@/features/projects/services/mockStore';

/**
 * Fetch all reusable project templates.
 * Future API: GET /api/v1/templates
 */
export async function getTemplates() {
  await simulateLatency(30);
  return cloneData(getMockStore().templates);
}

export async function getTemplateById(id) {
  await simulateLatency(20);
  const tpl = getMockStore().templates.find((t) => t.id === id);
  return tpl ? cloneData(tpl) : null;
}

/**
 * Save an existing project's current blocks as a reusable template.
 * Future API: POST /api/v1/templates
 */
export async function createTemplateFromProject(projectId, { name, description } = {}) {
  await simulateLatency(70);
  const store = getMockStore();
  const project = store.projects.find((p) => p.id === projectId);
  if (!project) throw new Error('Project not found');

  const rev = project.draftRevision || project.publishedRevision;
  const newTemplate = {
    id: createBlockId('tpl'),
    slug: `custom-${Date.now().toString(36)}`,
    name: {
      en: name || `${rev.title.en} Template`,
      ar: name || `قالب ${rev.title.ar}`,
    },
    description: {
      en: description || rev.summary.en,
      ar: description || rev.summary.ar,
    },
    categoryId: project.categoryId,
    isSystem: false,
    coverImage: project.coverImage,
    themeConfig: cloneData(rev.themeConfig || DEFAULT_THEME_CONFIG),
    blocks: cloneData(rev.blocks || []),
  };

  store.templates.push(newTemplate);
  return cloneData(newTemplate);
}
