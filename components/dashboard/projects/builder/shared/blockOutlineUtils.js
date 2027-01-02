import { getBlockDefinition, isSupportedBlockType } from '../blockRegistry.js';

export const STUDIO_OUTLINE_DND_MIME = 'application/x-studio-block-id';

/**
 * Strips raw HTML tags and collapses whitespace into a safe single-line plain-text label.
 * Never returns "[object Object]".
 */
function toPlainText(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'number') {
        return Number.isFinite(value) ? String(value) : '';
    }
    if (typeof value !== 'string') return '';
    const withoutTags = value.replace(/<[^>]*>/g, ' ');
    const normalized = withoutTags.replace(/\s+/g, ' ').trim();
    return normalized;
}

function firstNonEmptyLine(value) {
    if (typeof value !== 'string') return '';
    const lines = value.split(/\r?\n/);
    for (const line of lines) {
        const cleaned = toPlainText(line);
        if (cleaned) return cleaned;
    }
    return '';
}

/**
 * Extracts a safe host/provider label from an embed URL without ever exposing
 * full URLs, paths, query strings, or tokens.
 */
function extractSafeEmbedHost(embedUrl) {
    if (typeof embedUrl !== 'string' || !embedUrl.trim()) return '';
    try {
        const parsed = new URL(embedUrl.trim());
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
        return parsed.hostname.replace(/^www\./i, '');
    } catch {
        return '';
    }
}

function readField(localeObj, key) {
    if (!localeObj || typeof localeObj !== 'object') return '';
    return toPlainText(localeObj[key]);
}

function deriveFromLocaleContent(type, loc) {
    if (!loc || typeof loc !== 'object') return '';

    switch (type) {
        case 'full_image':
            return readField(loc, 'caption') || readField(loc, 'alt');
        case 'split_media_text':
            return readField(loc, 'heading') || firstNonEmptyLine(loc.body);
        case 'image_grid':
        case 'carousel':
            return readField(loc, 'heading') || readField(loc, 'caption');
        case 'heading_text':
            return (
                readField(loc, 'heading') ||
                readField(loc, 'eyebrow') ||
                firstNonEmptyLine(loc.body)
            );
        case 'color_palette': {
            const heading = readField(loc, 'heading');
            if (heading) return heading;
            if (Array.isArray(loc.swatches) && loc.swatches.length > 0) {
                const first = loc.swatches[0];
                const hex = typeof first === 'string' ? toPlainText(first) : toPlainText(first?.hex);
                return hex ? `${loc.swatches.length} · ${hex}` : '';
            }
            return '';
        }
        case 'metrics_strip': {
            const heading = readField(loc, 'heading');
            if (heading) return heading;
            if (Array.isArray(loc.items) && loc.items.length > 0) {
                const first = loc.items[0];
                if (first && typeof first === 'object') {
                    const val = toPlainText(first.value);
                    const lbl = toPlainText(first.label);
                    if (val && lbl) return `${val} ${lbl}`;
                    if (val) return val;
                    if (lbl) return lbl;
                }
            }
            return '';
        }
        case 'video_embed':
        case 'prototype_embed':
            return readField(loc, 'title') || readField(loc, 'caption');
        case 'divider':
            return '';
        default:
            return (
                readField(loc, 'heading') ||
                readField(loc, 'title') ||
                readField(loc, 'caption')
            );
    }
}

/**
 * Pure, non-mutating derivation of a human-readable Outline title for any block.
 * Priority: active editingLang content -> English fallback -> safe embed host
 * (for embed blocks) -> localized block type label -> raw block.type.
 */
export function deriveBlockOutlineTitle(
    block,
    { editingLang = 'en', uiLang = 'en' } = {},
) {
    if (!block || typeof block !== 'object') {
        return {
            title: '—',
            typeLabel: '',
            usedContentTitle: false,
            isSupported: false,
        };
    }

    const def = getBlockDefinition(block.type);
    const isSupported = isSupportedBlockType(block.type);
    const typeLabel = def?.label?.[uiLang] || def?.label?.en || String(block.type || 'block');

    if (block.type === 'divider') {
        return {
            title: typeLabel,
            typeLabel,
            usedContentTitle: false,
            isSupported,
        };
    }

    const content = block.content && typeof block.content === 'object' ? block.content : {};
    const primaryLocale = editingLang === 'ar' ? 'ar' : 'en';

    const primaryTitle = deriveFromLocaleContent(block.type, content[primaryLocale]);
    if (primaryTitle) {
        return {
            title: primaryTitle,
            typeLabel,
            usedContentTitle: true,
            isSupported,
        };
    }

    if (primaryLocale !== 'en') {
        const enTitle = deriveFromLocaleContent(block.type, content.en);
        if (enTitle) {
            return {
                title: enTitle,
                typeLabel,
                usedContentTitle: true,
                isSupported,
            };
        }
    }

    if (block.type === 'video_embed' || block.type === 'prototype_embed') {
        const safeHost = extractSafeEmbedHost(block.embedUrl);
        if (safeHost) {
            return {
                title: `${typeLabel} · ${safeHost}`,
                typeLabel,
                usedContentTitle: true,
                isSupported,
            };
        }
    }

    return {
        title: typeLabel,
        typeLabel,
        usedContentTitle: false,
        isSupported,
    };
}

/**
 * Builds and filters Outline entries while preserving original project order
 * and 1-based positions (never renumbering filtered results).
 */
export function filterOutlineBlocks(
    blocks = [],
    rawQuery = '',
    { editingLang = 'en', uiLang = 'en' } = {},
) {
    if (!Array.isArray(blocks)) return [];
    const q = String(rawQuery || '').trim().toLowerCase();

    const entries = blocks.map((block, originalIndex) => {
        const def = getBlockDefinition(block?.type);
        const derived = deriveBlockOutlineTitle(block, { editingLang, uiLang });
        const position = String(originalIndex + 1).padStart(2, '0');
        return {
            block,
            originalIndex,
            position,
            title: derived.title,
            typeLabel: derived.typeLabel,
            usedContentTitle: derived.usedContentTitle,
            isSupported: derived.isSupported,
            labelEn: def?.label?.en || '',
            labelAr: def?.label?.ar || '',
            typeKey: String(block?.type || ''),
        };
    });

    if (!q) return entries;

    return entries.filter((entry) => {
        return (
            entry.title.toLowerCase().includes(q) ||
            entry.typeKey.toLowerCase().includes(q) ||
            entry.labelEn.toLowerCase().includes(q) ||
            entry.labelAr.toLowerCase().includes(q) ||
            entry.position.includes(q) ||
            String(entry.originalIndex + 1) === q
        );
    });
}

/**
 * Resolves an ID-based drag-and-drop reorder against the latest authoritative blocks array.
 * Returns { fromIndex, toIndex } or null when invalid or no-op.
 */
export function resolveOutlineReorderByIds(
    blocks = [],
    sourceBlockId,
    targetBlockId,
    position = 'before',
) {
    if (!Array.isArray(blocks) || blocks.length < 2) return null;
    if (sourceBlockId == null || targetBlockId == null) return null;

    const src = String(sourceBlockId).trim();
    const tgt = String(targetBlockId).trim();
    if (!src || !tgt || src === tgt) return null;

    const fromIndex = blocks.findIndex((b) => String(b?.id) === src);
    const targetIndex = blocks.findIndex((b) => String(b?.id) === tgt);
    if (fromIndex === -1 || targetIndex === -1) return null;

    const insertionSlot = position === 'after' ? targetIndex + 1 : targetIndex;
    const toIndex = fromIndex < insertionSlot ? insertionSlot - 1 : insertionSlot;
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= blocks.length) return null;

    return { fromIndex, toIndex };
}
