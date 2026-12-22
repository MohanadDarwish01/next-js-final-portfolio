/**
 * Frontend Data Contracts, Validators & Future API Documentation
 *
 * These contracts define the canonical shapes for Projects, Revisions, Content Blocks,
 * Media Assets, Templates, and Analytics. They are used by mock services today and
 * document the exact HTTP/JSON contracts expected from the future backend API.
 */

export const PROJECT_STATUSES = /** @type {const} */ ({
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
});

export const BLOCK_CATEGORIES = /** @type {const} */ ({
  BASIC: 'basic',
  MEDIA: 'media',
  LAYOUT: 'layout',
  CREATIVE: 'creative',
  SOFTWARE: 'software',
});

export const DEFAULT_THEME_CONFIG = {
  mode: 'dark', // 'dark' | 'light'
  backgroundColor: '#0a0c0a',
  surfaceColor: '#101410',
  accentColor: '#b6f04a',
  textColor: '#ffffff',
  mutedTextColor: '#a1a1aa',
  contentWidth: 'contained', // 'narrow' | 'contained' | 'wide' | 'full'
  sectionSpacing: 'comfortable', // 'compact' | 'comfortable' | 'airy'
  heroLayout: 'editorial', // 'editorial' | 'split' | 'fullbleed' | 'minimal'
  headerStyle: 'glass', // 'glass' | 'solid' | 'transparent'
  typographyPreset: 'modern', // 'modern' | 'editorial' | 'technical'
};

export const ALLOWED_EMBED_PROVIDERS = {
  youtube: {
    label: 'YouTube',
    hosts: ['youtube.com', 'www.youtube.com', 'youtu.be', 'www.youtube-nocookie.com'],
  },
  vimeo: {
    label: 'Vimeo',
    hosts: ['vimeo.com', 'player.vimeo.com'],
  },
  figma: {
    label: 'Figma',
    hosts: ['figma.com', 'www.figma.com'],
  },
  codepen: {
    label: 'CodePen',
    hosts: ['codepen.io'],
  },
  stackblitz: {
    label: 'StackBlitz',
    hosts: ['stackblitz.com'],
  },
  codesandbox: {
    label: 'CodeSandbox',
    hosts: ['codesandbox.io'],
  },
  github_gist: {
    label: 'GitHub Gist',
    hosts: ['gist.github.com'],
  },
};

const UNSAFE_PROTOCOLS = ['javascript:', 'data:', 'file:', 'vbscript:', 'blob:'];

/**
 * Validates an iframe or external URL on the client.
 * - Rejects unsafe schemes and embedded credentials.
 * - Allows relative `/demo/...` routes for the self-contained internal demo page.
 * - Requires https: for external URLs (or http: only on localhost).
 *
 * @param {string} rawUrl
 * @param {{ allowRelative?: boolean }} [options]
 * @returns {{ valid: boolean, normalizedUrl: string | null, reason?: string }}
 */
export function validateEmbedUrl(rawUrl, { allowRelative = true } = {}) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { valid: false, normalizedUrl: null, reason: 'URL is required.' };
  }

  const trimmed = rawUrl.trim();
  const lower = trimmed.toLowerCase();

  if (UNSAFE_PROTOCOLS.some((proto) => lower.startsWith(proto))) {
    return { valid: false, normalizedUrl: null, reason: 'Unsafe URL protocol is not permitted.' };
  }

  // Allow internal self-contained demo routes (e.g. /demo/honda-configurator)
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return { valid: true, normalizedUrl: trimmed };
  }

  try {
    const parsed = new URL(trimmed);

    if (parsed.username || parsed.password) {
      return { valid: false, normalizedUrl: null, reason: 'Embedded credentials in URLs are not allowed.' };
    }

    const isLocalhost =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';

    if (parsed.protocol !== 'https:' && !(isLocalhost && parsed.protocol === 'http:')) {
      return {
        valid: false,
        normalizedUrl: null,
        reason: 'External embeds must use HTTPS.',
      };
    }

    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return { valid: false, normalizedUrl: null, reason: 'Invalid URL format.' };
  }
}

/**
 * Generates a stable unique block ID.
 * @param {string} [prefix='blk']
 */
export function createBlockId(prefix = 'blk') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Creates a canonical ContentBlock node.
 *
 * @param {object} params
 * @param {string} params.type
 * @param {object} [params.content]
 * @param {object} [params.settings]
 * @param {Array} [params.children]
 * @param {boolean} [params.visible=true]
 * @param {number} [params.schemaVersion=1]
 */
export function createContentBlock({
  id,
  type,
  content = {},
  settings = {},
  children = [],
  visible = true,
  schemaVersion = 1,
  responsive = { mobile: { hidden: false, stack: true } },
}) {
  return {
    id: id || createBlockId(),
    type,
    schemaVersion,
    visible,
    content,
    settings: {
      width: 'contained',
      alignment: 'left',
      paddingY: 'md',
      marginY: 'none',
      borderRadius: 'lg',
      ...settings,
    },
    responsive,
    children,
  };
}

/**
 * Future Backend API Contract Reference (Documentation Only — Not Implemented Yet)
 *
 * GET    /api/v1/projects                 -> { items: Project[], total: number, page: number, limit: number }
 * POST   /api/v1/projects                 -> { project: Project }
 * GET    /api/v1/projects/:id             -> { project: Project }
 * PATCH  /api/v1/projects/:id             -> { project: Project }
 * DELETE /api/v1/projects/:id             -> { deleted: true, id: string }
 * POST   /api/v1/projects/:id/duplicate   -> { project: Project }
 * PUT    /api/v1/projects/:id/draft       -> { revision: ProjectRevision, conflict?: boolean }
 * POST   /api/v1/projects/:id/publish     -> { project: Project, publishedRevision: ProjectRevision }
 * POST   /api/v1/projects/:id/unpublish   -> { project: Project }
 * GET    /api/v1/projects/:id/revisions   -> { revisions: ProjectRevision[] }
 * POST   /api/v1/projects/:id/revisions/:revId/restore -> { draftRevision: ProjectRevision }
 * GET    /api/v1/public/projects/:slug    -> { project: PublicProjectView }
 * GET    /api/v1/media                    -> { items: MediaAsset[], total: number }
 * POST   /api/v1/media                    -> { asset: MediaAsset }
 * DELETE /api/v1/media/:id                -> { deleted: true, id: string }
 * GET    /api/v1/templates                -> { items: ProjectTemplate[] }
 * GET    /api/v1/analytics/projects/:id   -> { analytics: ProjectAnalytics }
 */
export const FUTURE_API_ENDPOINTS = {
  PROJECTS: '/api/v1/projects',
  PUBLIC_PROJECT_BY_SLUG: '/api/v1/public/projects/:slug',
  MEDIA: '/api/v1/media',
  TEMPLATES: '/api/v1/templates',
  ANALYTICS: '/api/v1/analytics',
};
