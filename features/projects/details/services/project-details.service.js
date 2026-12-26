// import { projectsMock } from '../../services/projects.mock';

import { projectsMock } from "../../data/projects.mock";
import { normalizeProjectItem } from "../../api/projects.service";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false' || !API_BASE;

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

function buildBlocksFromProject(rawItem, rawNextItem = null, lang = 'en') {
    const isRtl = lang === 'ar';
    const item = normalizeProjectItem(rawItem) || rawItem;
    const nextItem = rawNextItem ? normalizeProjectItem(rawNextItem) || rawNextItem : null;

    const blocks = [
        {
            id: `hero-${item.slug}`,
            type: 'hero',
            enabled: true,
            ui: {
                layout: 'split',
                theme: 'lime-accent',
                showBadges: true,
                showBackLink: true,
                showCta: Boolean(item.liveUrl || item.repoUrl || item.liveDemo),
                aspectRatio: '16/9',
            },
            content: {
                eyebrow: item.categoryLabel || item.category || (isRtl ? 'مشروع' : 'Case Study'),
                title: item.title,
                summary: item.summary,
                coverImage: item.coverImage || item.image || item.cover,
                year: item.year,
                categoryLabel: item.categoryLabel || item.category,
                tags: item.tags || [],
                ctaLabel: isRtl ? 'عرض مباشر' : 'Live Demo',
                ctaUrl: item.liveUrl || (typeof item.liveDemo === 'string' ? item.liveDemo : null),
                repoLabel: isRtl ? 'الكود المصدري' : 'Source Code',
                repoUrl: item.repoUrl || null,
            },
        },
        {
            id: `meta-${item.slug}`,
            type: 'meta_metrics',
            enabled: true,
            ui: {
                columns: 4,
                showDividers: true,
                showMeta: true,
                showStats: Array.isArray(item.stats) && item.stats.length > 0,
                highlightColor: 'lime',
                surface: 'card',
            },
            content: {
                client: item.client || item.title,
                role: item.role || (isRtl ? 'مطور Full-Stack' : 'Full-Stack Developer'),
                timeline: item.timeline || item.year || '2026',
                location: item.location || (isRtl ? 'القاهرة، مصر' : 'Cairo, Egypt'),
                stats: item.stats || [],
            },
        },
    ];

    if (Array.isArray(item.tags) && item.tags.length > 0) {
        blocks.push({
            id: `tech-${item.slug}`,
            type: 'tech_stack',
            enabled: true,
            ui: { variant: 'pills', groupByCategory: false, columns: 3, showCounts: false },
            content: {
                eyebrow: isRtl ? 'التقنيات' : 'Stack',
                heading: isRtl ? 'تم البناء باستخدام' : 'Technologies Used',
                items: item.tags,
            },
        });
    }

    if (nextItem) {
        blocks.push({
            id: `next-${item.slug}`,
            type: 'next_project',
            enabled: true,
            ui: { showPreviewImage: true, showBackLink: true, align: 'left' },
            content: {
                eyebrow: isRtl ? 'المشروع التالي' : 'Next Case Study',
                nextSlug: nextItem.slug,
                nextTitle: nextItem.title,
                nextSummary: nextItem.summary,
                nextCategory: nextItem.categoryLabel || nextItem.category,
                nextImage: nextItem.image || nextItem.coverImage,
                backLabel: isRtl ? 'العودة لكل المشاريع' : 'Back to All Projects',
                backHref: '/projects',
            },
        });
    }

    return blocks;
}

function resolveMockProject(slug, lang) {
    const normalizedSlug = decodeURIComponent(String(slug || ''))
        .trim()
        .toLowerCase();

    const langData = projectsMock?.[lang] || projectsMock?.en;
    const list = Array.isArray(langData?.items) ? langData.items : [];
    const idx = list.findIndex(
        (p) => String(p.slug || '').trim().toLowerCase() === normalizedSlug
    );

    if (idx === -1) return null;

    const item = list[idx];
    const nextItem = list.length > 1 ? list[(idx + 1) % list.length] : null;

    return {
        slug: item.slug,
        meta: {
            title: item.title,
            summary: item.summary,
            year: item.year,
        },
        // Use custom blocks if present on this project, otherwise auto-generate them
        blocks:
            Array.isArray(item.blocks) && item.blocks.length > 0
                ? item.blocks
                : buildBlocksFromProject(item, nextItem, lang),
    };
}

export async function getProjectDetails(slug, lang = 'en') {
    const safeLang = lang === 'ar' ? 'ar' : 'en';

    if (USE_MOCKS) {
        return resolveMockProject(slug, safeLang);
    }

    try {
        const json = await apiFetch(
            `/api/v1/projects/${encodeURIComponent(slug)}?lang=${safeLang}`,
            {
                lang: safeLang,
                tags: ['projects', `project-${slug}`],
            }
        );
        const payload = json?.data ?? json;

        if (!payload) return resolveMockProject(slug, safeLang);

        return {
            slug: payload.slug || slug,
            meta: payload.meta || {
                title: payload.title,
                summary: payload.summary,
                year: payload.year,
            },
            blocks:
                Array.isArray(payload.blocks) && payload.blocks.length > 0
                    ? payload.blocks
                    : buildBlocksFromProject(payload, payload.nextProject || null, safeLang),
        };
    } catch (err) {
        console.warn(`[project-details.service] Falling back to mock for "${slug}":`, err.message);
        return resolveMockProject(slug, safeLang);
    }
}

export async function getAllProjectSlugs() {
    if (!USE_MOCKS) {
        try {
            const json = await apiFetch('/api/v1/projects?per_page=100', {
                lang: 'en',
                tags: ['projects'],
            });
            const payload = json?.data ?? json;
            const items = Array.isArray(payload?.items) ? payload.items : [];
            if (items.length > 0) {
                return items.map((i) => i.slug).filter(Boolean);
            }
        } catch (err) {
            console.warn('[project-details.service] Falling back to mock slugs:', err.message);
        }
    }

    const langItems = projectsMock?.en?.items || [];
    return langItems.map((i) => i.slug).filter(Boolean);
}

export default getProjectDetails;
