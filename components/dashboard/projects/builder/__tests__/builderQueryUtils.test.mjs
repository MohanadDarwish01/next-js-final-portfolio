import test from 'node:test';
import assert from 'node:assert/strict';

import {
  areSearchParamsEqual,
  buildUpdatedSearchParams,
  getCanonicalQueryPatch,
  parseQueryState,
  serializeRelativeUrl,
} from '../../../../../lib/dashboard/navigation/dashboardQueryUtils.js';
import {
  BUILDER_QUERY_SCHEMA,
  buildPostCreateProjectUrl,
  resolveBuilderBlockSelection,
} from '../shared/builderQueryUtils.js';
import {
  duplicateBlockAt,
  insertBlockAt,
  moveBlockAt,
  removeBlockById,
} from '../blockMutations.js';

const SAMPLE_BLOCKS = [
  { id: 'blk_1', type: 'heading_text', order: 0 },
  { id: 'blk_2', type: 'full_image', order: 1 },
  { id: 'blk_legacy', type: 'legacy_custom_widget', order: 2 },
];

test('1-6. Builder schema parses valid & invalid tabs, langs, viewports and omits defaults', () => {
  const valid = parseQueryState('?tab=theme&lang=ar&viewport=mobile&block=blk_2', BUILDER_QUERY_SCHEMA);
  assert.deepEqual(valid, {
    panel: 'canvas',
    tab: 'theme',
    block: 'blk_2',
    lang: 'ar',
    viewport: 'mobile',
    library: 'blocks',
    zoom: '100',
    focus: '0',
  });

  const invalid = parseQueryState('?tab=unknown&lang=fr&viewport=tv&focus=yes', BUILDER_QUERY_SCHEMA);
  assert.deepEqual(invalid, {
    panel: 'canvas',
    tab: 'project',
    block: '',
    lang: 'en',
    viewport: 'desktop',
    library: 'blocks',
    zoom: '100',
    focus: '0',
  });

  const omitted = buildUpdatedSearchParams(
    '?tab=theme&lang=ar&viewport=mobile&zoom=fit&focus=1&keep=1',
    { tab: 'project', lang: 'en', viewport: 'desktop', zoom: '100', focus: '0' },
    { schema: BUILDER_QUERY_SCHEMA }
  );
  assert.equal(omitted.toString(), 'keep=1');
});

test('7-10. Atomic tab/block update, deferred loading preservation, and stale block cleanup', () => {
  const atomic = buildUpdatedSearchParams(
    '?lang=ar&viewport=tablet&ref=dash',
    { tab: 'block', block: 'blk_2' },
    { schema: BUILDER_QUERY_SCHEMA }
  );
  assert.equal(atomic.get('tab'), 'block');
  assert.equal(atomic.get('block'), 'blk_2');
  assert.equal(atomic.get('lang'), 'ar');
  assert.equal(atomic.get('viewport'), 'tablet');
  assert.equal(atomic.get('ref'), 'dash');

  // While project is still loading (isReady=false), do not mark block for cleanup
  const loadingRes = resolveBuilderBlockSelection({
    rawBlockId: 'blk_2',
    explicitTabParam: null,
    parsedTab: 'project',
    blocks: [],
    isReady: false,
  });
  assert.equal(loadingRes.shouldCleanBlock, false);
  assert.equal(loadingRes.selectedBlockId, 'blk_2');

  // Once loaded, valid block selects and auto-opens block tab when tab was omitted
  const readyValid = resolveBuilderBlockSelection({
    rawBlockId: 'blk_2',
    explicitTabParam: null,
    parsedTab: 'project',
    blocks: SAMPLE_BLOCKS,
    isReady: true,
  });
  assert.equal(readyValid.selectedBlockId, 'blk_2');
  assert.equal(readyValid.effectiveTab, 'block');
  assert.equal(readyValid.shouldSyncTabToBlock, true);
  assert.equal(readyValid.shouldCleanBlock, false);

  // Explicit non-block tab is honored while preserving valid selected block
  const explicitTheme = resolveBuilderBlockSelection({
    rawBlockId: 'blk_2',
    explicitTabParam: 'theme',
    parsedTab: 'theme',
    blocks: SAMPLE_BLOCKS,
    isReady: true,
  });
  assert.equal(explicitTheme.selectedBlockId, 'blk_2');
  assert.equal(explicitTheme.effectiveTab, 'theme');
  assert.equal(explicitTheme.shouldSyncTabToBlock, false);

  // Stale / nonexistent block ID is cleared safely
  const stale = resolveBuilderBlockSelection({
    rawBlockId: 'blk_missing',
    explicitTabParam: 'block',
    parsedTab: 'block',
    blocks: SAMPLE_BLOCKS,
    isReady: true,
  });
  assert.equal(stale.selectedBlockId, null);
  assert.equal(stale.shouldCleanBlock, true);
});

test('11. Unknown existing blocks can be selected without mutating or deleting them', () => {
  const unknownRes = resolveBuilderBlockSelection({
    rawBlockId: 'blk_legacy',
    explicitTabParam: 'block',
    parsedTab: 'block',
    blocks: SAMPLE_BLOCKS,
    isReady: true,
  });
  assert.equal(unknownRes.selectedBlockId, 'blk_legacy');
  assert.equal(unknownRes.shouldCleanBlock, false);
});

test('12-15. Block insert, duplicate, delete, and reorder preserve/update selection safely', () => {
  const inserted = insertBlockAt(SAMPLE_BLOCKS, 'divider', 1, { hasUnsupportedBlocks: false });
  assert.ok(inserted.insertedBlock);
  const afterInsert = resolveBuilderBlockSelection({
    rawBlockId: inserted.insertedBlock.id,
    explicitTabParam: 'block',
    parsedTab: 'block',
    blocks: inserted.blocks,
    isReady: true,
  });
  assert.equal(afterInsert.selectedBlockId, inserted.insertedBlock.id);

  const duplicated = duplicateBlockAt(SAMPLE_BLOCKS, 0, { hasUnsupportedBlocks: false });
  assert.ok(duplicated.duplicatedBlock);
  assert.notEqual(duplicated.duplicatedBlock.id, SAMPLE_BLOCKS[0].id);

  const removedOther = removeBlockById(SAMPLE_BLOCKS, 'blk_1', { hasUnsupportedBlocks: false });
  assert.equal(removedOther.removed, true);
  const afterOtherRemoved = resolveBuilderBlockSelection({
    rawBlockId: 'blk_2',
    explicitTabParam: 'block',
    parsedTab: 'block',
    blocks: removedOther.blocks,
    isReady: true,
  });
  assert.equal(afterOtherRemoved.selectedBlockId, 'blk_2');
  assert.equal(afterOtherRemoved.shouldCleanBlock, false);

  const reordered = moveBlockAt(SAMPLE_BLOCKS, 0, 1, { hasUnsupportedBlocks: false });
  assert.equal(reordered.moved, true);
  const afterReorder = resolveBuilderBlockSelection({
    rawBlockId: 'blk_1',
    explicitTabParam: 'block',
    parsedTab: 'block',
    blocks: reordered.blocks,
    isReady: true,
  });
  assert.equal(afterReorder.selectedBlockId, 'blk_1');
});

test('16-19. Post-create URL transition, unrelated param & hash preservation, and no-op detection', () => {
  const postCreate = buildPostCreateProjectUrl(
    42,
    '?tab=block&block=blk_1&lang=ar&viewport=mobile&stale=1',
    SAMPLE_BLOCKS
  );
  assert.equal(postCreate, '/dashboard/projects/42?tab=block&block=blk_1&lang=ar&viewport=mobile');

  const postCreateStaleBlock = buildPostCreateProjectUrl(
    42,
    '?tab=block&block=missing&lang=en',
    SAMPLE_BLOCKS
  );
  assert.equal(postCreateStaleBlock, '/dashboard/projects/42?tab=block');

  const current = new URLSearchParams('tab=block&block=blk_2&utm=keep');
  const noop = buildUpdatedSearchParams(current, { tab: 'block' }, { schema: BUILDER_QUERY_SCHEMA });
  assert.equal(areSearchParamsEqual(current, noop), true);
  assert.equal(
    serializeRelativeUrl('/dashboard/projects/24', noop, '#canvas'),
    '/dashboard/projects/24?tab=block&block=blk_2&utm=keep#canvas'
  );
});

test('20. Phase 6F.3D.1: Block to Project tab navigation preserves tab=project when block is selected and survives canonicalization', () => {
  // Block -> Project while block remains selected
  const initial = new URLSearchParams('block=blk_2&tab=block&lang=ar');
  const toProject = buildUpdatedSearchParams(
    initial,
    { tab: 'project' },
    { schema: BUILDER_QUERY_SCHEMA }
  );
  assert.equal(toProject.get('tab'), 'project');
  assert.equal(toProject.get('block'), 'blk_2');
  assert.equal(toProject.get('lang'), 'ar');

  // Explicit tab=project survives canonicalization with no-op (needsUpdate=false)
  const canonical = getCanonicalQueryPatch(toProject, BUILDER_QUERY_SCHEMA, {
    keys: ['tab', 'lang', 'viewport'],
  });
  assert.equal(canonical.needsUpdate, false);
  assert.deepEqual(canonical.patch, {});

  // Resolution honors explicit tab=project even with valid block
  const resolution = resolveBuilderBlockSelection({
    rawBlockId: toProject.get('block'),
    explicitTabParam: toProject.get('tab'),
    parsedTab: canonical.values.tab,
    blocks: SAMPLE_BLOCKS,
    isReady: true,
  });
  assert.equal(resolution.effectiveTab, 'project');
  assert.equal(resolution.selectedBlockId, 'blk_2');
  assert.equal(resolution.shouldSyncTabToBlock, false);

  // Theme and Media tab navigation also retain selected block
  const toTheme = buildUpdatedSearchParams(toProject, { tab: 'theme' }, { schema: BUILDER_QUERY_SCHEMA });
  assert.equal(toTheme.get('tab'), 'theme');
  assert.equal(toTheme.get('block'), 'blk_2');

  const toMedia = buildUpdatedSearchParams(toTheme, { tab: 'media' }, { schema: BUILDER_QUERY_SCHEMA });
  assert.equal(toMedia.get('tab'), 'media');
  assert.equal(toMedia.get('block'), 'blk_2');

  // Project tab without selected block omits tab=project
  const noBlock = buildUpdatedSearchParams(
    toProject,
    { block: null, tab: 'project' },
    { schema: BUILDER_QUERY_SCHEMA }
  );
  assert.equal(noBlock.has('tab'), false);
  assert.equal(noBlock.has('block'), false);
  assert.equal(noBlock.get('lang'), 'ar');

  // Post-create with stale block also omits tab=project
  assert.equal(
    buildPostCreateProjectUrl(42, '?tab=project&block=missing', SAMPLE_BLOCKS),
    '/dashboard/projects/42'
  );
});

test('21. Phase 6I.1D: Mobile panel URL state (parsing, invalid fallback, default omission, atomic updates, no preview param, post-create preservation)', () => {
  // Default omission when panel=canvas
  const toCanvas = buildUpdatedSearchParams(
    new URLSearchParams('panel=blocks&tab=media'),
    { panel: 'canvas' },
    { schema: BUILDER_QUERY_SCHEMA }
  );
  assert.equal(toCanvas.has('panel'), false);
  assert.equal(toCanvas.get('tab'), 'media');

  // Invalid panel (including transient 'preview') falls back to 'canvas' and canonicalizes away
  const invalidCanonical = getCanonicalQueryPatch(
    new URLSearchParams('panel=preview&tab=theme&utm=1'),
    BUILDER_QUERY_SCHEMA,
    { keys: ['tab', 'lang', 'viewport', 'panel'] }
  );
  assert.equal(invalidCanonical.values.panel, 'canvas');
  assert.equal(invalidCanonical.needsUpdate, true);
  assert.equal(invalidCanonical.patch.panel, null);

  // Atomic panel + tab + block update preserves unrelated params
  const atomic = buildUpdatedSearchParams(
    new URLSearchParams('utm=keep'),
    { panel: 'inspector', tab: 'block', block: 'blk_1' },
    { schema: BUILDER_QUERY_SCHEMA }
  );
  assert.equal(atomic.get('panel'), 'inspector');
  assert.equal(atomic.get('tab'), 'block');
  assert.equal(atomic.get('block'), 'blk_1');
  assert.equal(atomic.get('utm'), 'keep');

  // Post-create URL transition preserves valid mobile panel alongside tab/block/lang/viewport
  const postCreateMobile = buildPostCreateProjectUrl(
    42,
    '?panel=inspector&tab=media&lang=ar',
    SAMPLE_BLOCKS
  );
  assert.equal(postCreateMobile, '/dashboard/projects/42?panel=inspector&tab=media&lang=ar');
});
