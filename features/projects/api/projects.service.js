// import { projectsMock } from '../data/projects.mock';

import { projectsMock } from "../data/projects.mock";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false' || !API_BASE;

/**
 * Normalize a single project item from either mock data or a backend API
 * (supports camelCase and snake_case fields, and `image` / `cover` / `coverImage`).
 */
export function normalizeProjectItem(item) {
    if (!item || typeof item !== 'object') return null;

    const image =
        item.image ||
        item.cover ||
        item.coverImage ||
        item.cover_image ||
        null;

    const liveUrl =
        item.liveUrl ||
        item.live_url ||
        (typeof item.liveDemo === 'string' ? item.liveDemo : null) ||
        (typeof item.live_demo === 'string' ? item.live_demo : null);

    const repoUrl = item.repoUrl || item.repo_url || null;

    return {
        ...item,
        image,
        cover: item.cover || image,
        coverImage: item.coverImage || image,
        categoryLabel:
            item.categoryLabel || item.category_label || item.category || '',
        liveDemo: Boolean(item.liveDemo ?? item.live_demo ?? liveUrl),
        liveUrl,
        repoUrl,
        tags: Array.isArray(item.tags) ? item.tags : [],
        stats: Array.isArray(item.stats) ? item.stats : [],
        featured: Boolean(item.featured),
        year: item.year != null ? String(item.year) : '',
    };
}

/**
 * Normalize the full projects payload and merge safely with mock defaults.
 */
function normalizeProjectsPayload(payload, fallback) {
    const rawItems = Array.isArray(payload?.items) ? payload.items : [];

    return {
        ...fallback,
        ...payload,
        featuredEyebrow:
            payload?.featuredEyebrow ||
            payload?.featured_eyebrow ||
            payload?.eyebrow ||
            fallback.featuredEyebrow,
        featuredHeading:
            payload?.featuredHeading ||
            payload?.featured_heading ||
            payload?.heading ||
            fallback.featuredHeading,
        featuredSubtitle:
            payload?.featuredSubtitle ||
            payload?.featured_subtitle ||
            fallback.featuredSubtitle,
        archiveEyebrow:
            payload?.archiveEyebrow ||
            payload?.archive_eyebrow ||
            fallback.archiveEyebrow,
        archiveHeading:
            payload?.archiveHeading ||
            payload?.archive_heading ||
            fallback.archiveHeading,
        searchPlaceholder:
            payload?.searchPlaceholder ||
            payload?.search_placeholder ||
            fallback.searchPlaceholder,
        categories:
            Array.isArray(payload?.categories) && payload.categories.length > 0
                ? payload.categories
                : fallback.categories,
        kpis:
            Array.isArray(payload?.kpis) && payload.kpis.length > 0
                ? payload.kpis
                : fallback.kpis,
        items: rawItems.map(normalizeProjectItem).filter(Boolean),
        meta: payload?.meta ?? null,
    };
}

/**
 * Helper to build clean query strings without empty/default values
 */
function buildQueryString(params = {}) {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (
            value === undefined ||
            value === null ||
            value === '' ||
            value === 'all' ||
            value === false
        ) {
            return;
        }
        sp.set(key, String(value));
    });
    const qs = sp.toString();
    return qs ? `?${qs}` : '';
}

/**
 * Shared fetch wrapper with safe JSON parsing + timeout
 */
async function apiFetch(path, { lang = 'en', revalidate = 60, tags = [] } = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            'Accept-Language': lang,
        },
        next: { revalidate, tags },
    });

    if (!res.ok) {
        throw new Error(`API Error ${res.status}: ${path}`);
    }

    return res.json();
}

/**
 * 1. Get full projects page payload (header, categories, KPIs, items)
 * Endpoint: GET /api/v1/projects?lang=en|ar
 */
export async function getProjectsContent(lang = 'en', filters = {}) {
    const safeLang = lang === 'ar' ? 'ar' : 'en';
    const fallback = projectsMock[safeLang];

    if (USE_MOCKS) {
        return normalizeProjectsPayload(fallback, fallback);
    }

    try {
        const qs = buildQueryString({
            lang: safeLang,
            category: filters.category,
            q: filters.q,
            year: filters.year,
            live: filters.live ? 1 : undefined,
            featured: filters.featured ? 1 : undefined,
            sort: filters.sort,
            page: filters.page,
            per_page: filters.perPage,
        });

        const json = await apiFetch(`/api/v1/projects${qs}`, {
            lang: safeLang,
            tags: ['projects'],
        });

        const payload = json?.data ?? json;
        return normalizeProjectsPayload(payload, fallback);
    } catch (err) {
        console.warn('[projects.service] Falling back to mock data:', err.message);
        return normalizeProjectsPayload(fallback, fallback);
    }
}

/**
 * 2. Get a single project by slug (for /projects/[slug])
 * Endpoint: GET /api/v1/projects/{slug}?lang=en|ar
 */
export async function getProjectBySlug(slug, lang = 'en') {
    const safeLang = lang === 'ar' ? 'ar' : 'en';
    const list = projectsMock[safeLang]?.items ?? [];

    const resolveFromMock = () => {
        const index = list.findIndex((item) => item.slug === slug);
        if (index === -1) return { project: null, prev: null, next: null };

        return {
            project: normalizeProjectItem(list[index]),
            prev: normalizeProjectItem(index > 0 ? list[index - 1] : list[list.length - 1]),
            next: normalizeProjectItem(index < list.length - 1 ? list[index + 1] : list[0]),
        };
    };

    if (USE_MOCKS) {
        return resolveFromMock();
    }

    try {
        const json = await apiFetch(
            `/api/v1/projects/${encodeURIComponent(slug)}?lang=${safeLang}`,
            { lang: safeLang, tags: ['projects', `project-${slug}`] }
        );
        const data = json?.data ?? json;
        const rawProject = data?.project ?? (data?.slug ? data : null);

        if (!rawProject) {
            return resolveFromMock();
        }

        return {
            project: normalizeProjectItem(rawProject),
            prev: normalizeProjectItem(data?.prev ?? null),
            next: normalizeProjectItem(data?.next ?? null),
        };
    } catch (err) {
        console.warn(`[projects.service] Falling back to mock for "${slug}":`, err.message);
        return resolveFromMock();
    }
}

/**
 * 3. Get featured projects only (for Home page or Swiper)
 * Endpoint: GET /api/v1/projects?featured=1&lang=en|ar
 */
export async function getFeaturedProjects(lang = 'en') {
    const safeLang = lang === 'ar' ? 'ar' : 'en';
    const data = await getProjectsContent(safeLang, { featured: 1 });
    return (data.items ?? []).filter((item) => item.featured);
}
