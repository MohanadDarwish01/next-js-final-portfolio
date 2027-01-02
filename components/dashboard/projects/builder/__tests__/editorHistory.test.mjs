import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EDITOR_HISTORY_LIMIT,
  applyHistorySnapshot,
  createHistoryState,
  extractHistorySnapshot,
  finalizeHistoryGroup,
  recordHistoryTransaction,
  stepHistoryRedo,
  stepHistoryUndo,
} from '../history/editorHistoryUtils.js';
import { createEmptyProjectState } from '../builderSerializer.js';
import { computeIsDirty } from '../useBuilderState.js';
import { buildStateSnapshot } from '../builderSerializer.js';
import { resolveBuilderBlockSelection } from '../shared/builderQueryUtils.js';

function makeBaseState() {
  const s = createEmptyProjectState();
  s.title = { en: 'Initial Title', ar: 'عنوان' };
  s.slug = 'initial-title';
  s.blocks = [
    {
      id: 'blk-1',
      type: 'heading_text',
      order: 0,
      layout: { width: 'contained', align: 'center', ratio: '16/9', gap: 'md', bgColor: null },
      content: { en: { heading: 'Hello', body: '' }, ar: { heading: '', body: '' } },
    },
  ];
  return s;
}

test('initial empty history, recording transaction, and no-op rejection', () => {
  const base = makeBaseState();
  let history = createHistoryState(base);
  assert.equal(history.past.length, 0);
  assert.equal(history.future.length, 0);

  // No-op edit (identical state)
  const sameHistory = recordHistoryTransaction(history, { ...base }, { actionId: 'noop' }, { now: 100 });
  assert.equal(sameHistory, history);
  assert.equal(sameHistory.past.length, 0);

  // Meaningful edit
  const edited = { ...base, title: { en: 'Updated Title', ar: 'عنوان' } };
  history = recordHistoryTransaction(history, edited, { actionId: 'title' }, { now: 200 });
  assert.equal(history.past.length, 1);
  assert.equal(history.future.length, 0);
});

test('undo, redo, sequential undo/redo, and redo invalidation after new edit', () => {
  const s0 = makeBaseState();
  const s1 = { ...s0, slug: 'step-1' };
  const s2 = { ...s0, slug: 'step-2' };
  const s3 = { ...s0, slug: 'step-3' };

  let h = createHistoryState(s0);
  h = recordHistoryTransaction(h, s1, { actionId: 's1' }, { now: 100 });
  h = recordHistoryTransaction(h, s2, { actionId: 's2' }, { now: 700 });
  h = recordHistoryTransaction(h, s3, { actionId: 's3' }, { now: 1300 });
  assert.equal(h.past.length, 3);

  // Sequential undo
  const u1 = stepHistoryUndo(h, s3);
  assert.equal(u1.applied, true);
  assert.equal(u1.nextState.slug, 'step-2');

  const u2 = stepHistoryUndo(u1.history, u1.nextState);
  assert.equal(u2.applied, true);
  assert.equal(u2.nextState.slug, 'step-1');

  // Sequential redo
  const r1 = stepHistoryRedo(u2.history, u2.nextState);
  assert.equal(r1.applied, true);
  assert.equal(r1.nextState.slug, 'step-2');

  // New edit invalidates remaining redo stack
  const sNew = { ...r1.nextState, slug: 'branch-new' };
  const hAfterNew = recordHistoryTransaction(r1.history, sNew, { actionId: 'branch' }, { now: 2000 });
  assert.equal(hAfterNew.future.length, 0);
});

test('enforces EDITOR_HISTORY_LIMIT (50) and snapshot immutability', () => {
  const base = makeBaseState();
  let h = createHistoryState(base);
  let cur = base;

  for (let i = 1; i <= 65; i += 1) {
    cur = { ...cur, slug: `slug-${i}` };
    h = recordHistoryTransaction(h, cur, { actionId: 'edit' }, { now: i * 1000 });
  }

  assert.equal(h.past.length, EDITOR_HISTORY_LIMIT);
  // Mutating `cur` externally must not corrupt recorded snapshots
  cur.blocks[0].content.en.heading = 'MUTATED_OUTSIDE';
  assert.equal(h.past[h.past.length - 1].snapshot.blocks[0].content.en.heading, 'Hello');
});

test('grouped text editing groups same field/locale within window and isolates across fields, locales, and finalized groups', () => {
  const s0 = makeBaseState();
  let h = createHistoryState(s0);

  // Rapid typing in title.en -> 1 group
  const t1 = { ...s0, title: { en: 'A', ar: '' } };
  const t2 = { ...s0, title: { en: 'AB', ar: '' } };
  const t3 = { ...s0, title: { en: 'ABC', ar: '' } };
  h = recordHistoryTransaction(h, t1, { groupKey: 'meta:title:en' }, { now: 100 });
  h = recordHistoryTransaction(h, t2, { groupKey: 'meta:title:en' }, { now: 250 });
  h = recordHistoryTransaction(h, t3, { groupKey: 'meta:title:en' }, { now: 400 });
  assert.equal(h.past.length, 1);

  // Different locale isolates into new transaction
  const tAr = { ...t3, title: { en: 'ABC', ar: 'أ' } };
  h = recordHistoryTransaction(h, tAr, { groupKey: 'meta:title:ar' }, { now: 450 });
  assert.equal(h.past.length, 2);

  // Finalize group forces next edit on same groupKey to start new transaction
  h = finalizeHistoryGroup(h);
  const tAr2 = { ...tAr, title: { en: 'ABC', ar: 'أب' } };
  h = recordHistoryTransaction(h, tAr2, { groupKey: 'meta:title:ar' }, { now: 500 });
  assert.equal(h.past.length, 3);

  // Structural op (no groupKey) creates independent transaction
  const tBlock = { ...tAr2, blocks: [...tAr2.blocks, { id: 'blk-2', type: 'divider', order: 1, layout: {}, content: {} }] };
  h = recordHistoryTransaction(h, tBlock, { actionId: 'add_block', blockId: 'blk-2' }, { now: 550 });
  assert.equal(h.past.length, 4);
});

test('tracks metadata, theme, block content, block layout, and media references while excluding is_published and runtime fields', () => {
  const s0 = makeBaseState();
  s0.is_published = true;
  const withRuntime = {
    ...s0,
    thumbnailFile: { name: 'cover.png' },
    createdProjectId: 99,
    theme_settings: { accentColor: '#A8FF35' },
  };

  const snap = extractHistorySnapshot(withRuntime);
  assert.equal('is_published' in snap, false);
  assert.equal('thumbnailFile' in snap, false);
  assert.equal('createdProjectId' in snap, false);
  assert.deepEqual(snap.theme_settings, { accentColor: '#A8FF35' });

  // Applying snapshot preserves current is_published even if it changed on server
  const current = { ...s0, is_published: false, theme_settings: { accentColor: '#FFFFFF' } };
  const applied = applyHistorySnapshot(current, snap);
  assert.equal(applied.is_published, false);
  assert.deepEqual(applied.theme_settings, { accentColor: '#A8FF35' });
});

test('media reference safety rejects deleted media on undo/redo and tolerates untrusted inventory', () => {
  const s0 = makeBaseState();
  s0.blocks = [{ id: 'img-1', type: 'full_image', order: 0, mediaIds: [10], layout: {}, content: {} }];
  const s1 = { ...s0, blocks: [{ id: 'img-1', type: 'full_image', order: 0, mediaIds: [], layout: {}, content: {} }] };

  let h = createHistoryState(s0);
  h = recordHistoryTransaction(h, s1, { actionId: 'remove_media', blockId: 'img-1' }, { now: 100 });

  // Media 10 was authoritatively deleted from gallery -> reject undo
  const blocked = stepHistoryUndo(h, s1, {
    validMediaIds: new Set([11, 12]),
    mediaInventoryTrusted: true,
  });
  assert.equal(blocked.applied, false);
  assert.equal(blocked.blockedReason, 'MISSING_MEDIA');
  assert.deepEqual(blocked.missingMediaIds, [10]);
  assert.deepEqual(blocked.nextState.blocks[0].mediaIds, []);

  // Untrusted/loading media inventory -> allow undo without false rejection
  const allowedWhenUntrusted = stepHistoryUndo(h, s1, {
    validMediaIds: new Set(),
    mediaInventoryTrusted: false,
  });
  assert.equal(allowedWhenUntrusted.applied, true);
  assert.deepEqual(allowedWhenUntrusted.nextState.blocks[0].mediaIds, [10]);
});

test('dirty-state integration, pending thumbnail preservation, and selection fallback after undo', () => {
  const s0 = makeBaseState();
  const savedSnapshot = buildStateSnapshot(s0);
  const s1 = {
    ...s0,
    blocks: [
      ...s0.blocks,
      { id: 'blk-new', type: 'divider', order: 1, layout: {}, content: {} },
    ],
  };

  let h = createHistoryState(s0);
  h = recordHistoryTransaction(h, s1, { actionId: 'add_block', blockId: 'blk-new' }, { now: 100 });
  assert.equal(computeIsDirty(s1, savedSnapshot, null), true);

  // Undo back to baseline -> clean if no pending thumbnail, dirty if pending thumbnail exists
  const u = stepHistoryUndo(h, s1);
  assert.equal(computeIsDirty(u.nextState, savedSnapshot, null), false);
  assert.equal(computeIsDirty(u.nextState, savedSnapshot, { name: 'thumb.png' }), true);

  // Redo -> dirty again
  const r = stepHistoryRedo(u.history, u.nextState);
  assert.equal(computeIsDirty(r.nextState, savedSnapshot, null), true);

  // Selection fallback when undo removes the selected block `blk-new`
  const selectionAfterUndo = resolveBuilderBlockSelection({
    rawBlockId: 'blk-new',
    explicitTabParam: 'block',
    parsedTab: 'block',
    blocks: u.nextState.blocks,
    isReady: true,
  });
  assert.equal(selectionAfterUndo.selectedBlockId, null);
  assert.equal(selectionAfterUndo.shouldCleanBlock, true);
});

test('legacy chapter media URLs block undo when authoritatively deleted while allowing external URLs', () => {
  const s0 = makeBaseState();
  s0.chapters = [
    {
      id: 'ch-1',
      order: 1,
      title: { en: 'Ch 1', ar: '' },
      body: { en: 'Body', ar: '' },
      media: ['https://cdn.example.com/deleted-asset.jpg'],
    },
  ];
  const s1 = {
    ...s0,
    chapters: [
      {
        ...s0.chapters[0],
        media: [],
      },
    ],
  };

  let h = createHistoryState(s0);
  h = recordHistoryTransaction(h, s1, { actionId: 'remove_chapter_media' }, { now: 100 });

  // Deleted gallery URL blocks undo
  const blocked = stepHistoryUndo(h, s1, {
    validMediaIds: new Set([1]),
    mediaInventoryTrusted: true,
    deletedMediaUrls: new Set(['https://cdn.example.com/deleted-asset.jpg']),
  });
  assert.equal(blocked.applied, false);
  assert.equal(blocked.blockedReason, 'MISSING_MEDIA');

  // External / non-deleted URL is allowed
  const allowed = stepHistoryUndo(h, s1, {
    validMediaIds: new Set([1]),
    mediaInventoryTrusted: true,
    deletedMediaUrls: new Set(['https://cdn.example.com/other.jpg']),
  });
  assert.equal(allowed.applied, true);
  assert.deepEqual(allowed.nextState.chapters[0].media, [
    'https://cdn.example.com/deleted-asset.jpg',
  ]);
});
