import {
  cloneSearchParams,
  getCanonicalQueryPatch,
  serializeRelativeUrl,
} from '../../../../../lib/dashboard/navigation/dashboardQueryUtils.js';
import { formatZoomParam, parseZoomParam } from './canvasZoomUtils.js';

export const BUILDER_INSPECTOR_TABS = ['project', 'block', 'theme', 'media'];
export const BUILDER_CONTENT_LANGS = ['en', 'ar'];
export const BUILDER_VIEWPORTS = ['desktop', 'tablet', 'mobile'];
export const BUILDER_MOBILE_PANELS = ['canvas', 'blocks', 'inspector'];
export const BUILDER_LIBRARY_TABS = ['blocks', 'outline'];


export const BUILDER_QUERY_SCHEMA = {
  panel: {
    type: 'enum',
    allowed: BUILDER_MOBILE_PANELS,
    defaultValue: 'canvas',
    history: 'push',
  },
  tab: {
    type: 'enum',
    allowed: BUILDER_INSPECTOR_TABS,
    defaultValue: 'project',
    history: 'push',
    // Preserve explicit ?tab=project whenever a ?block= param is present so
    // block deep-link auto-opening does not hijack explicit Project tab navigation.
    omitDefault: (_value, params) => !params.get('block'),
  },
  block: {
    type: 'string',
    defaultValue: '',
    trim: true,
    allowEmpty: false,
    history: 'push',
  },
  lang: {
    type: 'enum',
    allowed: BUILDER_CONTENT_LANGS,
    defaultValue: 'en',
    history: 'replace',
  },
  viewport: {
    type: 'enum',
    allowed: BUILDER_VIEWPORTS,
    defaultValue: 'desktop',
    history: 'replace',
  },
  library: {
    type: 'enum',
    allowed: BUILDER_LIBRARY_TABS,
    defaultValue: 'blocks',
    history: 'replace',
    omitDefault: true,
  },
  zoom: {
    type: 'string',
    defaultValue: '100',
    history: 'replace',
    trim: true,
    allowEmpty: false,
    omitDefault: (value) => formatZoomParam(parseZoomParam(value)) === null,
  },
  focus: {
    type: 'enum',
    allowed: ['0', '1'],
    defaultValue: '0',
    history: 'replace',
    omitDefault: true,
  },
};

/**
 * Resolves the active selected block ID and effective Inspector tab from URL
 * query state against the authoritative loaded blocks list.
 *
 * - While `isReady` is false (loading / unhydrated), preserves the raw block ID
 *   without marking it for cleanup.
 * - Once `isReady` is true:
 *   - If `rawBlockId` matches an existing block, selects it and opens `block`
 *     tab when `tab` was omitted from the URL.
 *   - If `rawBlockId` does not match any block, falls back to `null` and marks
 *     `shouldCleanBlock: true` so the caller can remove the stale param via replaceState.
 *
 * @param {object} params
 * @param {string | null | undefined} params.rawBlockId
 * @param {string | null | undefined} params.explicitTabParam
 * @param {string} [params.parsedTab='project']
 * @param {Array<{ id: string | number }>} [params.blocks=[]]
 * @param {boolean} [params.isReady=false]
 * @returns {{
 *   selectedBlockId: string | number | null,
 *   effectiveTab: string,
 *   shouldCleanBlock: boolean,
 *   shouldSyncTabToBlock: boolean,
 * }}
 */
export function resolveBuilderBlockSelection({
  rawBlockId,
  explicitTabParam,
  parsedTab = 'project',
  blocks = [],
  isReady = false,
}) {
  const normalizedBlockId =
    typeof rawBlockId === 'string' && rawBlockId.trim() ? rawBlockId.trim() : null;

  const hasExplicitValidTab =
    typeof explicitTabParam === 'string' &&
    BUILDER_INSPECTOR_TABS.includes(explicitTabParam);

  if (!normalizedBlockId) {
    return {
      selectedBlockId: null,
      effectiveTab: hasExplicitValidTab ? explicitTabParam : parsedTab,
      shouldCleanBlock: false,
      shouldSyncTabToBlock: false,
    };
  }

  if (!isReady) {
    return {
      selectedBlockId: normalizedBlockId,
      effectiveTab: hasExplicitValidTab ? explicitTabParam : 'block',
      shouldCleanBlock: false,
      shouldSyncTabToBlock: false,
    };
  }

  const matched = Array.isArray(blocks)
    ? blocks.find((b) => b && b.id !== undefined && b.id !== null && String(b.id) === normalizedBlockId)
    : null;

  if (matched) {
    return {
      selectedBlockId: matched.id,
      effectiveTab: hasExplicitValidTab ? explicitTabParam : 'block',
      shouldCleanBlock: false,
      shouldSyncTabToBlock: !hasExplicitValidTab,
    };
  }

  return {
    selectedBlockId: null,
    effectiveTab: hasExplicitValidTab ? explicitTabParam : parsedTab,
    shouldCleanBlock: true,
    shouldSyncTabToBlock: false,
  };
}

/**
 * Builds the destination URL when transitioning from `/dashboard/projects/new`
 * to `/dashboard/projects/{createdId}` after successful project creation.
 * Preserves valid canonical navigational parameters (`tab`, `lang`, `viewport`,
 * and `block` only if that block exists in the saved project's blocks).
 *
 * @param {string | number | null | undefined} createdId
 * @param {URLSearchParams | string | null | undefined} currentSearch
 * @param {Array<{ id: string | number }>} [blocks=[]]
 * @returns {string}
 */
export function buildPostCreateProjectUrl(createdId, currentSearch, blocks = []) {
  if (!createdId) {
    return '/dashboard/projects';
  }

  const cloned = cloneSearchParams(currentSearch);
  const rawBlock = cloned.get('block');
  if (rawBlock) {
    const exists = Array.isArray(blocks) && blocks.some((b) => String(b?.id) === rawBlock);
    if (!exists) {
      cloned.delete('block');
    }
  }

  const { patch } = getCanonicalQueryPatch(cloned, BUILDER_QUERY_SCHEMA);
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === undefined || v === '') {
      cloned.delete(k);
    } else {
      cloned.set(k, String(v));
    }
  }

  // Only keep Builder-owned navigational parameters on the new project route
  const preserved = new URLSearchParams();
  for (const key of Object.keys(BUILDER_QUERY_SCHEMA)) {
    const val = cloned.get(key);
    if (val) {
      preserved.set(key, val);
    }
  }

  return serializeRelativeUrl(`/dashboard/projects/${createdId}`, preserved);
}
