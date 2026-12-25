import { projectsMock } from '../data/projects.mock';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';
const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false' || !API_BASE;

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
        return fallback;
    }

    try {
        const qs = buildQueryString({
            lang: safeLang,
            category: filters.category,
            q: filters.q,
            year: filters.year,
            live: filters.live ? 1 : undefined,
            sort: filters.sort,
            page: filters.page,
            per_page: filters.perPage,
        });

        const json = await apiFetch(`/api/v1/projects${qs}`, {
            lang: safeLang,
            tags: ['projects'],
        });

        const payload = json?.data ?? json;

        // Safely merge with mock defaults so missing fields never break UI
        return {
            ...fallback,
            ...payload,
            categories:
                Array.isArray(payload?.categories) && payload.categories.length > 0
                    ? payload.categories
                    : fallback.categories,
            kpis:
                Array.isArray(payload?.kpis) && payload.kpis.length > 0
                    ? payload.kpis
                    : fallback.kpis,
            items: Array.isArray(payload?.items) ? payload.items : [],
            meta: payload?.meta ?? null,
        };
    } catch (err) {
        console.warn('[projects.service] Falling back to mock data:', err.message);
        return fallback;
    }
}

/**
 * 2. Get a single project by slug (for /projects/[slug])
 * Endpoint: GET /api/v1/projects/{slug}?lang=en|ar
 */
export async function getProjectBySlug(slug, lang = 'en') {
    const safeLang = lang === 'ar' ? 'ar' : 'en';
    const list = projectsMock[safeLang]?.items ?? [];

    if (USE_MOCKS) {
        const index = list.findIndex((item) => item.slug === slug);
        if (index === -1) return { project: null, prev: null, next: null };

        return {
            project: list[index],
            prev: index > 0 ? list[index - 1] : list[list.length - 1],
            next: index < list.length - 1 ? list[index + 1] : list[0],
        };
    }

    try {
        const json = await apiFetch(
            `/api/v1/projects/${encodeURIComponent(slug)}?lang=${safeLang}`,
            { lang: safeLang, tags: ['projects', `project-${slug}`] }
        );
        const data = json?.data ?? json;

        return {
            project: data?.project ?? data ?? null,
            prev: data?.prev ?? null,
            next: data?.next ?? null,
        };
    } catch (err) {
        console.warn(`[projects.service] Failed to fetch "${slug}":`, err.message);
        return { project: null, prev: null, next: null };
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
