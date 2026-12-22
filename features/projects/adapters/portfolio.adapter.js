/**
 * Adapts a normalized Project entity into the lightweight card view-model
 * used by ProjectCard, PortfolioSwiper, and the Projects Archive.
 */
export function adaptProjectToCard(project, lang = 'en') {
  const locale = lang?.startsWith('ar') ? 'ar' : 'en';
  const rev = project.publishedRevision || project.draftRevision;

  return {
    id: project.id,
    slug: project.slug,
    status: project.status,
    featured: project.featured,
    categoryId: project.categoryId,
    category: rev?.categoryLabel?.[locale] || rev?.categoryLabel?.en || project.industry,
    title: rev?.title?.[locale] || rev?.title?.en || 'Untitled Project',
    description: rev?.summary?.[locale] || rev?.summary?.en || '',
    image: project.coverImage,
    tags: locale === 'ar' && project.tagsAr?.length ? project.tagsAr : project.tags || [],
    technologies: project.technologies || [],
    industry: project.industry,
    year: project.year,
    hasInteractiveDemo: Boolean(project.hasInteractiveDemo),
    demoUrl: project.demoUrl || null,
    updatedAt: project.updatedAt,
    publishedAt: project.publishedAt,
  };
}

export function adaptProjectsToCards(projects = [], lang = 'en') {
  return projects.map((project) => adaptProjectToCard(project, lang));
}
