/**
 * Unified Project Builder Serializer — Phase 6B Foundation
 *
 * Separates:
 * - Original server data & read-only metadata (never spread into mutation payloads)
 * - Editable normalized state
 * - Display-only defaults (THEME_DISPLAY_DEFAULTS)
 * - Explicit allowlist of verified writable fields (WRITABLE_PROJECT_FIELDS)
 * - Safe JSON vs Multipart FormData serialization & two-step save planning
 */

export const THEME_DISPLAY_DEFAULTS = Object.freeze({
  accentColor: '#a8ff35',
  coverOverlay: 0.45,
  showToc: true,
});

export const WRITABLE_PROJECT_FIELDS = new Set([
  'project_category_id',
  'slug',
  'template_type',
  'category_label',
  'title',
  'description',
  'content',
  'quote',
  'quote_author',
  'quote_author_role',
  'metrics',
  'chapters',
  'blocks',
  'theme_settings',
  'tags',
  'fallback_image',
  'client_name',
  'project_year',
  'live_url',
  'github_url',
  'featured',
  'is_published',
  'sort_order',
]);

const READ_ONLY_SERVER_FIELDS = new Set([
  'id',
  'thumbnail',
  'gallery',
  'created_at',
  'updated_at',
  'has_en',
  'has_ar',
  'locale_status',
]);

export function createEmptyProjectState() {
  return {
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
    metrics: { en: [], ar: [] },
    tags: { en: [], ar: [] },
    client_name: { en: '', ar: '' },
    project_year: '',
    live_url: '',
    github_url: '',
    fallback_image: '',
    featured: false,
    is_published: false,
    chapters: [],
    blocks: [],
    theme_settings: null,
  };
}

function normalizeBilingualText(value) {
  if (!value || typeof value !== 'object') return { en: '', ar: '' };
  return {
    en: typeof value.en === 'string' ? value.en : '',
    ar: typeof value.ar === 'string' ? value.ar : '',
  };
}

function normalizeBilingualArray(value) {
  if (!value || typeof value !== 'object') return { en: [], ar: [] };
  return {
    en: Array.isArray(value.en) ? [...value.en] : [],
    ar: Array.isArray(value.ar) ? [...value.ar] : [],
  };
}

/**
 * Extract read-only and unknown server fields for local inspection without
 * ever leaking them into mutation payloads.
 */
export function extractServerMetadata(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const meta = {};
  Object.keys(raw).forEach((key) => {
    if (READ_ONLY_SERVER_FIELDS.has(key) || !WRITABLE_PROJECT_FIELDS.has(key)) {
      meta[key] = raw[key];
    }
  });
  return meta;
}

/**
 * Hydrate an API ProjectAdminResource into normalized editable state.
 * Preserves unknown block properties, additional theme_settings properties,
 * and null theme_settings without inventing defaults.
 */
export function hydrateProjectState(raw) {
  if (!raw || typeof raw !== 'object') {
    return createEmptyProjectState();
  }

  const blocks = Array.isArray(raw.blocks)
    ? raw.blocks.map((block, index) => {
        const rawLayout = block?.layout && typeof block.layout === 'object' ? { ...block.layout } : {};
        if (rawLayout.bgColor === '') {
          rawLayout.bgColor = null;
        }
        return {
          ...block,
          id: String(block?.id || `blk_loaded_${index}`),
          type: typeof block?.type === 'string' ? block.type : '',
          order: Number.isFinite(Number(block?.order)) ? Number(block.order) : index,
          layout: rawLayout,
          content:
            block?.content && typeof block.content === 'object'
              ? {
                  ...block.content,
                  en: block.content.en && typeof block.content.en === 'object' ? { ...block.content.en } : {},
                  ar: block.content.ar && typeof block.content.ar === 'object' ? { ...block.content.ar } : {},
                }
              : { en: {}, ar: {} },
          mediaIds: Array.isArray(block?.mediaIds) ? [...block.mediaIds] : [],
          embedUrl: typeof block?.embedUrl === 'string' && block.embedUrl.trim() ? block.embedUrl : null,
        };
      })
    : [];

  const chapters = Array.isArray(raw.chapters)
    ? raw.chapters.map((ch, idx) => ({
        ...ch,
        id: String(ch?.id || `ch-${idx + 1}`),
        order: Number.isFinite(Number(ch?.order)) ? Number(ch.order) : idx + 1,
        title: normalizeBilingualText(ch?.title),
        body: normalizeBilingualText(ch?.body),
        media: Array.isArray(ch?.media) ? [...ch.media] : [],
      }))
    : [];

  const themeSettings =
    raw.theme_settings && typeof raw.theme_settings === 'object' && !Array.isArray(raw.theme_settings)
      ? { ...raw.theme_settings }
      : null;

  return {
    project_category_id:
      raw.project_category_id !== undefined && raw.project_category_id !== null
        ? String(raw.project_category_id)
        : '',
    slug: typeof raw.slug === 'string' ? raw.slug : '',
    template_type: raw.template_type || 'case_study',
    category_label: normalizeBilingualText(raw.category_label),
    title: normalizeBilingualText(raw.title),
    description: normalizeBilingualText(raw.description),
    content: normalizeBilingualText(raw.content),
    quote: normalizeBilingualText(raw.quote),
    quote_author: typeof raw.quote_author === 'string' ? raw.quote_author : '',
    quote_author_role: normalizeBilingualText(raw.quote_author_role),
    metrics: normalizeBilingualArray(raw.metrics),
    tags: normalizeBilingualArray(raw.tags),
    client_name: normalizeBilingualText(raw.client_name),
    project_year: raw.project_year ? String(raw.project_year) : '',
    live_url: typeof raw.live_url === 'string' ? raw.live_url : '',
    github_url: typeof raw.github_url === 'string' ? raw.github_url : '',
    fallback_image: typeof raw.fallback_image === 'string' ? raw.fallback_image : '',
    featured: Boolean(raw.featured),
    is_published: Boolean(raw.is_published),
    chapters,
    blocks,
    theme_settings: themeSettings,
  };
}

/**
 * Deterministic snapshot for dirty-state comparison.
 */
export function buildStateSnapshot(state) {
  return JSON.stringify(state || createEmptyProjectState());
}

/**
 * Build the authoritative JSON payload for POST/PUT /admin/projects.
 * Uses only verified writable fields; never spreads arbitrary server fields.
 */
export function buildProjectJsonPayload(state, options = {}) {
  const {
    includeBlocks = true,
    includeTheme = true,
    includeChapters = true,
    overridePublished = undefined,
  } = options;

  const isPublished =
    typeof overridePublished === 'boolean'
      ? overridePublished
      : Boolean(state.is_published);

  const payload = {
    project_category_id: state.project_category_id
      ? Number(state.project_category_id)
      : null,
    slug: (state.slug || '').trim(),
    template_type: state.template_type || 'case_study',
    category_label: {
      en: state.category_label?.en ?? '',
      ar: state.category_label?.ar ?? '',
    },
    title: {
      en: state.title?.en ?? '',
      ar: state.title?.ar ?? '',
    },
    description: {
      en: state.description?.en ?? '',
      ar: state.description?.ar ?? '',
    },
    content: {
      en: state.content?.en ?? '',
      ar: state.content?.ar ?? '',
    },
    quote: {
      en: state.quote?.en ?? '',
      ar: state.quote?.ar ?? '',
    },
    quote_author: state.quote_author?.trim() || null,
    quote_author_role: {
      en: state.quote_author_role?.en ?? '',
      ar: state.quote_author_role?.ar ?? '',
    },
    metrics: {
      en: Array.isArray(state.metrics?.en) ? state.metrics.en.filter(Boolean) : [],
      ar: Array.isArray(state.metrics?.ar) ? state.metrics.ar.filter(Boolean) : [],
    },
    tags: {
      en: Array.isArray(state.tags?.en) ? state.tags.en.filter(Boolean) : [],
      ar: Array.isArray(state.tags?.ar) ? state.tags.ar.filter(Boolean) : [],
    },
    client_name: {
      en: state.client_name?.en ?? '',
      ar: state.client_name?.ar ?? '',
    },
    project_year: state.project_year?.trim() || null,
    live_url: state.live_url?.trim() || null,
    github_url: state.github_url?.trim() || null,
    fallback_image: state.fallback_image?.trim() || null,
    featured: Boolean(state.featured),
    is_published: isPublished,
  };

  if (includeChapters) {
    payload.chapters = (state.chapters || []).map((ch, idx) => ({
      ...ch,
      id: ch.id || `ch-${idx + 1}`,
      order: idx + 1,
      title: { en: ch.title?.en ?? '', ar: ch.title?.ar ?? '' },
      body: { en: ch.body?.en ?? '', ar: ch.body?.ar ?? '' },
      media: Array.isArray(ch.media) ? [...ch.media] : [],
    }));
  }

  if (includeTheme) {
    payload.theme_settings =
      state.theme_settings && typeof state.theme_settings === 'object'
        ? { ...state.theme_settings }
        : null;
  }

  if (includeBlocks) {
    payload.blocks = (state.blocks || []).map((block, idx) => {
      const normalizedLayout =
        block.layout && typeof block.layout === 'object' ? { ...block.layout } : {};
      if (normalizedLayout.bgColor === '') {
        normalizedLayout.bgColor = null;
      }
      return {
        ...block,
        id: String(block.id),
        type: block.type,
        order: idx,
        layout: normalizedLayout,
        content: {
          en: block.content?.en && typeof block.content.en === 'object' ? { ...block.content.en } : {},
          ar: block.content?.ar && typeof block.content.ar === 'object' ? { ...block.content.ar } : {},
        },
        mediaIds: Array.isArray(block.mediaIds) ? [...block.mediaIds] : [],
        embedUrl: block.embedUrl && String(block.embedUrl).trim() ? String(block.embedUrl).trim() : null,
      };
    });
  }

  return payload;
}

/**
 * Detect fields/values that cannot be faithfully represented in a single multipart/form-data request.
 */
export function detectMultipartUnsupportedValues(state, baselineState = null) {
  const reasons = [];

  if (Array.isArray(state.blocks) && state.blocks.length > 0) {
    reasons.push('blocks_present');
  } else if (baselineState && Array.isArray(baselineState.blocks) && baselineState.blocks.length > 0) {
    reasons.push('blocks_cleared');
  }

  if (state.theme_settings !== null && state.theme_settings !== undefined) {
    reasons.push('theme_settings_present');
  } else if (baselineState && baselineState.theme_settings !== null) {
    reasons.push('theme_settings_cleared');
  }

  if (baselineState) {
    if ((baselineState.chapters?.length || 0) > 0 && (state.chapters?.length || 0) === 0) {
      reasons.push('chapters_cleared');
    }
    if ((baselineState.metrics?.en?.length || 0) > 0 && (state.metrics?.en?.length || 0) === 0) {
      reasons.push('metrics_en_cleared');
    }
    if ((baselineState.metrics?.ar?.length || 0) > 0 && (state.metrics?.ar?.length || 0) === 0) {
      reasons.push('metrics_ar_cleared');
    }
    ['quote_author', 'project_year', 'live_url', 'github_url', 'fallback_image'].forEach((field) => {
      if (baselineState[field] && !state[field]) {
        reasons.push(`${field}_cleared_to_null`);
      }
    });
  }

  return {
    unsupported: reasons.length > 0,
    reasons,
  };
}

/**
 * Build a multipart FormData payload for thumbnail upload.
 * - Encodes booleans as '1'/'0' for Laravel.
 * - Serializes chapters.*.media.
 * - Intentionally omits `blocks` and `theme_settings` so they are never corrupted or
 *   JSON-stringified into multipart; structured data is persisted via the JSON step.
 */
export function buildProjectFormDataPayload(state, thumbnailFile, options = {}) {
  const json = buildProjectJsonPayload(state, {
    ...options,
    includeBlocks: false,
    includeTheme: false,
  });
  const fd = new FormData();

  if (json.project_category_id !== null) {
    fd.append('project_category_id', String(json.project_category_id));
  }
  fd.append('slug', json.slug);
  fd.append('template_type', json.template_type);

  ['category_label', 'title', 'description', 'content', 'quote', 'quote_author_role', 'client_name'].forEach(
    (field) => {
      if (json[field]?.en !== undefined && json[field].en !== '') {
        fd.append(`${field}[en]`, json[field].en);
      }
      if (json[field]?.ar !== undefined && json[field].ar !== '') {
        fd.append(`${field}[ar]`, json[field].ar);
      }
    }
  );

  if (json.quote_author) fd.append('quote_author', json.quote_author);
  if (json.project_year) fd.append('project_year', json.project_year);
  if (json.live_url) fd.append('live_url', json.live_url);
  if (json.github_url) fd.append('github_url', json.github_url);
  if (json.fallback_image) fd.append('fallback_image', json.fallback_image);

  fd.append('featured', json.featured ? '1' : '0');
  fd.append('is_published', json.is_published ? '1' : '0');

  json.tags.en.forEach((tag, i) => fd.append(`tags[en][${i}]`, tag));
  json.tags.ar.forEach((tag, i) => fd.append(`tags[ar][${i}]`, tag));
  json.metrics.en.forEach((m, i) => fd.append(`metrics[en][${i}]`, m));
  json.metrics.ar.forEach((m, i) => fd.append(`metrics[ar][${i}]`, m));

  (json.chapters || []).forEach((ch, idx) => {
    fd.append(`chapters[${idx}][id]`, ch.id);
    fd.append(`chapters[${idx}][order]`, String(ch.order));
    fd.append(`chapters[${idx}][title][en]`, ch.title.en);
    fd.append(`chapters[${idx}][title][ar]`, ch.title.ar);
    fd.append(`chapters[${idx}][body][en]`, ch.body.en);
    fd.append(`chapters[${idx}][body][ar]`, ch.body.ar);
    (ch.media || []).forEach((mediaUrl, mIdx) => {
      fd.append(`chapters[${idx}][media][${mIdx}]`, mediaUrl);
    });
  });

  if (thumbnailFile) {
    fd.append('thumbnail', thumbnailFile);
  }

  return fd;
}

/**
 * Plan the non-destructive HTTP save strategy using only verified endpoints.
 */
export function planProjectSave({
  isNew,
  state,
  baselineState = null,
  thumbnailFile = null,
  hasUnsupportedBlocks = false,
  blocksDirty = false,
}) {
  const includeBlocks = !(hasUnsupportedBlocks && !blocksDirty);

  if (!thumbnailFile) {
    return {
      strategy: 'single_json',
      includeBlocks,
      steps: ['json'],
    };
  }

  if (isNew) {
    // Create as draft via JSON first (preserves blocks/theme/nulls/arrays), then attach thumbnail via PUT FormData.
    return {
      strategy: 'create_json_then_thumbnail',
      includeBlocks,
      steps: ['json_create_draft', 'multipart_thumbnail'],
    };
  }

  const multipartCheck = detectMultipartUnsupportedValues(state, baselineState);
  if (!multipartCheck.unsupported) {
    return {
      strategy: 'single_multipart',
      includeBlocks: false,
      steps: ['multipart_thumbnail'],
    };
  }

  // Existing project with thumbnail + structured/null/empty-array changes:
  // Step 1 uploads thumbnail via FormData (keeping baseline publication state);
  // Step 2 commits full JSON payload (including blocks, theme_settings, nulls, empty arrays, and target publication).
  return {
    strategy: 'multipart_thumbnail_then_json',
    includeBlocks,
    unsupportedReasons: multipartCheck.reasons,
    steps: ['multipart_thumbnail', 'json_update'],
  };
}
