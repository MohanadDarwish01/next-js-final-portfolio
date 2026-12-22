import { PORTFOLIO_DATA } from '../data/portfolio.data';
import { PORTFOLIO_DETAILS } from '../data/portfolio.details';

export const PROJECT_TYPES = [
  'case-study',
  'photoshoot',
  'social-media',
  'branding',
  'web-motion',
];

const CATEGORY_FALLBACK_MAP = {
  dashboard: 'case-study',
  mobile: 'case-study',
  web: 'web-motion',
  'design-system': 'branding',
};

/**
 * Normalizes a project's type without mutating the underlying data contract.
 */
export function normalizeProjectType(item) {
  if (item?.type && PROJECT_TYPES.includes(item.type)) {
    return item.type;
  }
  return CATEGORY_FALLBACK_MAP[item?.categoryId] || 'case-study';
}

export function normalizeProjectItem(item, index = 0) {
  const type = normalizeProjectType(item);
  return {
    ...item,
    type,
    orderIndex: index,
    year: item.year || 2025,
    industry: item.industry || '',
    client: item.client || '',
    tools: Array.isArray(item.tools) ? item.tools : item.tags || [],
    deliverables: Array.isArray(item.deliverables) ? item.deliverables : [],
    tags: Array.isArray(item.tags) ? item.tags : [],
  };
}

export function getArchiveProjects(lang = 'en') {
  const normalizedLang = lang === 'ar' ? 'ar' : 'en';
  const source = PORTFOLIO_DATA[normalizedLang] || PORTFOLIO_DATA.en;
  return (source.items || []).map((item, idx) => normalizeProjectItem(item, idx));
}

export function getCategoryCounts(projects = []) {
  const counts = {
    all: projects.length,
    'case-study': 0,
    photoshoot: 0,
    'social-media': 0,
    branding: 0,
    'web-motion': 0,
  };

  for (const project of projects) {
    if (counts[project.type] !== undefined) {
      counts[project.type] += 1;
    }
  }

  return counts;
}

export function getFilterOptions(projects = []) {
  const industries = new Set();
  const years = new Set();
  const deliverables = new Set();

  for (const p of projects) {
    if (p.industry) industries.add(p.industry);
    if (p.year) years.add(String(p.year));
    for (const d of p.deliverables) {
      if (d) deliverables.add(d);
    }
  }

  return {
    industries: Array.from(industries).sort(),
    years: Array.from(years).sort((a, b) => Number(b) - Number(a)),
    deliverables: Array.from(deliverables).sort(),
  };
}

export function filterAndSortProjects(
  projects = [],
  {
    category = 'all',
    q = '',
    industry = 'all',
    year = 'all',
    deliverable = 'all',
    sort = 'featured',
  } = {}
) {
  const query = q.trim().toLowerCase();

  const filtered = projects.filter((p) => {
    if (category && category !== 'all' && p.type !== category) return false;
    if (industry && industry !== 'all' && p.industry !== industry) return false;
    if (year && year !== 'all' && String(p.year) !== String(year)) return false;
    if (
      deliverable &&
      deliverable !== 'all' &&
      !p.deliverables.includes(deliverable)
    ) {
      return false;
    }

    if (query) {
      const searchable = [
        p.title,
        p.description,
        p.client,
        p.industry,
        p.category,
        ...p.tags,
        ...p.tools,
        ...p.deliverables,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(query)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (sort === 'newest') {
    sorted.sort((a, b) => Number(b.year) - Number(a.year) || a.orderIndex - b.orderIndex);
  } else if (sort === 'oldest') {
    sorted.sort((a, b) => Number(a.year) - Number(b.year) || a.orderIndex - b.orderIndex);
  } else if (sort === 'alphabetical') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    // featured: featured items first, then archive order
    sorted.sort((a, b) => {
      if (Boolean(b.featured) !== Boolean(a.featured)) {
        return b.featured ? 1 : -1;
      }
      return a.orderIndex - b.orderIndex;
    });
  }

  return sorted;
}

/**
 * Resolves a project by slug and merges type-specific detail data.
 * Only populates sections from actual available data — never fabricates metrics.
 */
export function getProjectBySlug(slug, lang = 'en') {
  const normalizedLang = lang === 'ar' ? 'ar' : 'en';
  const projects = getArchiveProjects(normalizedLang);
  const index = projects.findIndex((p) => p.slug === slug);

  if (index === -1) return null;

  const project = projects[index];
  const langDetails = PORTFOLIO_DETAILS[normalizedLang]?.[slug] || {};
  const fallbackDetails = PORTFOLIO_DETAILS.en?.[slug] || {};
  const mergedDetails = {
    ...fallbackDetails,
    ...langDetails,
  };

  // Provide clean structural fallbacks using only existing project fields
  if (project.type === 'case-study' && !mergedDetails.caseStudy) {
    mergedDetails.caseStudy = {
      role: project.deliverables[0] || null,
      timeline: project.year ? String(project.year) : null,
      platform: project.industry || null,
      impact: null,
      overview: {
        problem: project.description,
        solution: null,
        tags: project.tags,
      },
      challenge: null,
      userFlows: {
        summary: null,
        images: project.image
          ? [{ id: `${project.id}-cover`, src: project.image, alt: project.title, caption: project.title }]
          : [],
      },
      designSystem: project.tools?.length
        ? { summary: null, tokens: project.tools, image: null }
        : null,
      finalImpact: null,
    };
  }

  if (project.type === 'photoshoot' && !mergedDetails.photoshoot) {
    mergedDetails.photoshoot = {
      camera: project.tools?.[0] || null,
      lens: project.tools?.[1] || null,
      lighting: null,
      framesCount: project.image ? 1 : 0,
      seriesName: project.title,
      photos: project.image
        ? [
            {
              id: `${project.id}-01`,
              src: project.image,
              alt: project.title,
              caption: project.title,
              aspectRatio: '16/10',
            },
          ]
        : [],
    };
  }

  if (project.type === 'social-media' && !mergedDetails.socialMedia) {
    mergedDetails.socialMedia = {
      brandPalette: ['#0A0C0A', '#B6F04A', '#FFFFFF'],
      platformsCount: 1,
      assetsCount: project.deliverables?.length || 1,
      profile: {
        handle: project.client ? project.client.toLowerCase().replace(/\s+/g, '.') : project.slug,
        name: project.client || project.title,
        bio: project.description,
        postsCount: String(project.deliverables?.length || 1),
        followers: null,
      },
      assets: project.image
        ? [
            {
              id: `${project.id}-asset-1`,
              category: 'feed',
              typeLabel: project.deliverables?.[0] || 'Feed',
              dimensions: '1080 × 1350',
              aspectRatio: '4/5',
              src: project.image,
              title: project.title,
            },
          ]
        : [],
    };
  }

  if (project.type === 'branding' && !mergedDetails.branding) {
    mergedDetails.branding = {
      introduction: project.description,
      concept: null,
      logoShowcase: {
        primaryName: project.client || project.title,
        variations: [
          { name: 'Primary Dark', description: project.title, variant: 'dark' },
          { name: 'Lime Accent', description: project.client || project.title, variant: 'lime' },
        ],
      },
      colorPalette: [
        { name: 'Obsidian', hex: '#0A0C0A', usage: 'Primary background' },
        { name: 'Lime Accent', hex: '#B6F04A', usage: 'Brand highlight' },
        { name: 'Ivory', hex: '#FFFFFF', usage: 'Typography' },
      ],
      typography: [],
      guidelines: [],
      applications: project.image
        ? [{ id: `${project.id}-app-1`, title: project.title, category: project.category, src: project.image }]
        : [],
    };
  }

  if (project.type === 'web-motion' && !mergedDetails.webMotion) {
    mergedDetails.webMotion = {
      overview: project.description,
      liveUrl: null,
      desktopPreview: project.image || null,
      tabletPreview: null,
      mobilePreview: null,
      technologies: (project.tools || []).map((tool) => ({ name: tool, category: 'Stack' })),
      motionShowcase: null,
      deliverablesList: project.deliverables || [],
    };
  }

  const prevIndex = (index - 1 + projects.length) % projects.length;
  const nextIndex = (index + 1) % projects.length;

  return {
    project: {
      ...project,
      ...mergedDetails,
    },
    previousProject: projects.length > 1 ? projects[prevIndex] : null,
    nextProject: projects.length > 1 ? projects[nextIndex] : null,
  };
}
