export const SETTINGS_SECTIONS = [
    'general',
    'bilingual',
    'template',
    'links',
    'visibility',
    'legacy',
];

export function getSectionForErrorKey(key = '') {
    if (
        key.startsWith('title.') ||
        key === 'slug' ||
        key === 'project_category_id' ||
        key === 'project_year'
    ) {
        return 'general';
    }
    if (
        key.startsWith('category_label.') ||
        key.startsWith('description.') ||
        key.startsWith('content.') ||
        key.startsWith('tags.') ||
        key.startsWith('client_name.')
    ) {
        return 'bilingual';
    }
    if (key === 'template_type') {
        return 'template';
    }
    if (key === 'live_url' || key === 'github_url') {
        return 'links';
    }
    if (key === 'featured' || key === 'is_published') {
        return 'visibility';
    }
    if (
        key === 'chapters' ||
        key.startsWith('chapters.') ||
        key.startsWith('quote') ||
        key.startsWith('metrics')
    ) {
        return 'legacy';
    }
    return null;
}

export function countSectionErrors(errors = {}) {
    const counts = {
        general: 0,
        bilingual: 0,
        template: 0,
        links: 0,
        visibility: 0,
        legacy: 0,
    };

    Object.keys(errors || {}).forEach((key) => {
        const val = errors[key];
        if (!val || (Array.isArray(val) && val.length === 0)) return;
        const section = getSectionForErrorKey(key);
        if (section) {
            counts[section] += 1;
        }
    });

    return counts;
}

export function getSectionsWithErrors(errors = {}) {
    const counts = countSectionErrors(errors);
    return SETTINGS_SECTIONS.filter((id) => counts[id] > 0);
}

export function slugifyProjectTitle(text) {
    return String(text || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function computeNextAutoSlug({
    isNew,
    createdProjectId,
    activeTab,
    currentSlug,
    prevTitleEn,
    nextTitleEn,
}) {
    if (!isNew || createdProjectId || activeTab !== 'en') return null;
    if (!currentSlug || currentSlug === slugifyProjectTitle(prevTitleEn)) {
        return slugifyProjectTitle(nextTitleEn);
    }
    return null;
}

export function isSafeExternalProjectUrl(url) {
    if (!url || typeof url !== 'string') return false;
    try {
        const parsed = new URL(url.trim());
        if (parsed.username || parsed.password) return false;
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
        return false;
    }
}
