import test from 'node:test';
import assert from 'node:assert/strict';

import { createEmptyBlock } from '../blockRegistry.js';
import { buildProjectJsonPayload } from '../builderSerializer.js';
import { validateProjectState } from '../builderValidation.js';
import {
    isEditorialBlockType,
    updateBlockContent,
    updateBlockLayout,
    addLocaleListItem,
    updateLocaleListItem,
    moveLocaleListItem,
    removeLocaleListItem,
} from '../blockMutations.js';

test('isEditorialBlockType recognizes exactly the 4 Phase 6D.2 editorial blocks', () => {
    assert.equal(isEditorialBlockType('heading_text'), true);
    assert.equal(isEditorialBlockType('color_palette'), true);
    assert.equal(isEditorialBlockType('metrics_strip'), true);
    assert.equal(isEditorialBlockType('divider'), true);
    assert.equal(isEditorialBlockType('full_image'), false);
    assert.equal(isEditorialBlockType('video_embed'), false);
});

test('heading_text updates preserve the other locale and unknown properties immutably', () => {
    const block = {
        ...createEmptyBlock('heading_text', 0),
        customMeta: 'keep',
        content: {
            en: { eyebrow: 'EN', heading: 'Title', body: 'Line 1\nLine 2' },
            ar: { eyebrow: 'ع', heading: 'عنوان', body: 'نص' },
        },
    };
    const next = updateBlockContent([block], block.id, 'en', { heading: 'Updated Title' });
    assert.equal(next[0].content.en.heading, 'Updated Title');
    assert.equal(next[0].content.en.body, 'Line 1\nLine 2');
    assert.equal(next[0].content.ar.heading, 'عنوان');
    assert.equal(next[0].customMeta, 'keep');
    assert.equal(block.content.en.heading, 'Title');
});

test('color_palette list operations preserve unknown item keys and separate locales', () => {
    const block = createEmptyBlock('color_palette', 0);
    let blocks = addLocaleListItem([block], block.id, 'en', 'swatches', {
        hex: '#a8ff35',
        name: 'Lime',
        role: 'Primary',
        wcagNote: 'AA',
    });
    blocks = addLocaleListItem(blocks, block.id, 'en', 'swatches', '#101410');
    blocks = updateLocaleListItem(blocks, block.id, 'en', 'swatches', 0, { name: 'Studio Lime' });
    blocks = moveLocaleListItem(blocks, block.id, 'en', 'swatches', 1, -1);

    assert.equal(blocks[0].content.en.swatches[0], '#101410');
    assert.equal(blocks[0].content.en.swatches[1].name, 'Studio Lime');
    assert.equal(blocks[0].content.en.swatches[1].wcagNote, 'AA');
    assert.deepEqual(blocks[0].content.ar.swatches, []);

    blocks = removeLocaleListItem(blocks, block.id, 'en', 'swatches', 0);
    assert.equal(blocks[0].content.en.swatches.length, 1);
});

test('metrics_strip preserves formatted string values and empty-array serialization', () => {
    const block = createEmptyBlock('metrics_strip', 0);
    let blocks = addLocaleListItem([block], block.id, 'en', 'items', {
        value: '2.5x',
        label: 'Conversion',
    });
    blocks = addLocaleListItem(blocks, block.id, 'en', 'items', {
        value: '120ms',
        label: 'Latency',
    });

    assert.equal(blocks[0].content.en.items[0].value, '2.5x');
    assert.equal(blocks[0].content.en.items[1].value, '120ms');

    const cleared = removeLocaleListItem(
        removeLocaleListItem(blocks, block.id, 'en', 'items', 1),
        block.id,
        'en',
        'items',
        0
    );
    const payload = buildProjectJsonPayload({
        project_category_id: '1',
        slug: 'test',
        template_type: 'case_study',
        title: { en: 'T', ar: 'ع' },
        description: { en: 'D', ar: 'و' },
        category_label: { en: 'C', ar: 'ت' },
        tags: { en: ['a'], ar: ['أ'] },
        blocks: cleared,
    });
    assert.deepEqual(payload.blocks[0].content.en.items, []);
});

test('divider supports only width, gap, and bgColor layout updates', () => {
    const block = createEmptyBlock('divider', 0);
    const next = updateBlockLayout([block], block.id, {
        width: 'full',
        gap: 'lg',
        bgColor: '#101410',
    });
    assert.equal(next[0].layout.width, 'full');
    assert.equal(next[0].layout.gap, 'lg');
    assert.equal(next[0].layout.bgColor, '#101410');

    const invalid = updateBlockLayout(next, block.id, { bgColor: 'not-a-hex' });
    const res = validateProjectState({
        project_category_id: '1',
        slug: 'div-test',
        title: { en: 'T', ar: 'ع' },
        description: { en: 'D', ar: 'و' },
        category_label: { en: 'C', ar: 'ت' },
        tags: { en: ['a'], ar: ['أ'] },
        blocks: invalid,
    });
    assert.equal(res.errors['blocks.0.layout.bgColor'], 'INVALID_HEX');
});

import { isValidHexColor } from '../builderValidation.js';
import { computeIsDirty, createInitialBuilderControl } from '../useBuilderState.js';

test('Strict HEX validation rejects 5-digit and 7-digit HEX values and accepts 3, 4, 6, 8 digits', () => {
  assert.equal(isValidHexColor('#abc'), true);
  assert.equal(isValidHexColor('#abcd'), true);
  assert.equal(isValidHexColor('#a8ff35'), true);
  assert.equal(isValidHexColor('#a8ff3580'), true);
  assert.equal(isValidHexColor('#12345'), false);
  assert.equal(isValidHexColor('#1234567'), false);
  assert.equal(isValidHexColor('rgb(0,0,0)'), false);

  const state = {
    project_category_id: '1',
    slug: 'swatch-hex',
    title: { en: 'T', ar: 'ع' },
    description: { en: 'D', ar: 'و' },
    category_label: { en: 'C', ar: 'ت' },
    tags: { en: ['a'], ar: ['أ'] },
    blocks: [
      {
        ...createEmptyBlock('color_palette', 0),
        content: {
          en: { heading: 'Colors', swatches: [{ hex: '#12345', name: 'Bad' }] },
          ar: { heading: '', swatches: [] },
        },
      },
    ],
  };
  const res = validateProjectState(state);
  assert.equal(res.valid, false);
  assert.equal(res.errors['blocks.0.content.en.swatches.0.hex'], 'INVALID_HEX');
});

test('Nested list helpers reject wrong block type, invalid array keys, bad indexes, and malformed non-arrays', () => {
  const heading = createEmptyBlock('heading_text', 0);
  const palette = createEmptyBlock('color_palette', 1);
  const malformed = {
    ...createEmptyBlock('metrics_strip', 2),
    content: { en: { items: 'not-an-array' }, ar: { items: [] } },
  };
  const blocks = [heading, palette, malformed];

  // Wrong block type / invalid array key returns exact same reference
  assert.equal(addLocaleListItem(blocks, heading.id, 'en', 'swatches', { hex: '#fff' }), blocks);
  assert.equal(addLocaleListItem(blocks, palette.id, 'en', 'items', { value: '1', label: 'A' }), blocks);

  // Malformed non-array value is NOT overwritten with []
  assert.equal(addLocaleListItem(blocks, malformed.id, 'en', 'items', { value: '1', label: 'A' }), blocks);
  assert.equal(blocks[2].content.en.items, 'not-an-array');

  // Non-integer and out-of-range indexes return exact same reference
  const withSwatch = addLocaleListItem([palette], palette.id, 'en', 'swatches', { hex: '#fff' });
  assert.equal(updateLocaleListItem(withSwatch, palette.id, 'en', 'swatches', 1.5, { name: 'X' }), withSwatch);
  assert.equal(updateLocaleListItem(withSwatch, palette.id, 'en', 'swatches', 5, { name: 'X' }), withSwatch);
  assert.equal(moveLocaleListItem(withSwatch, palette.id, 'en', 'swatches', 0, -1), withSwatch);
  assert.equal(removeLocaleListItem(withSwatch, palette.id, 'en', 'swatches', -1), withSwatch);

  // Unsupported-block lock prevents all nested mutations
  assert.equal(
    addLocaleListItem(withSwatch, palette.id, 'en', 'swatches', { hex: '#000' }, { hasUnsupportedBlocks: true }),
    withSwatch
  );
});

test('metrics_strip preserves numeric zero and dirty-state tracks editorial edits', () => {
  const m = createEmptyBlock('metrics_strip', 0);
  const withZero = addLocaleListItem([m], m.id, 'en', 'items', { value: 0, label: 'Errors' });
  assert.equal(withZero[0].content.en.items[0].value, 0);

  const control = createInitialBuilderControl({
    id: 12,
    project_category_id: 1,
    slug: 'ed-dirty',
    title: { en: 'T', ar: 'ع' },
    description: { en: 'D', ar: 'و' },
    category_label: { en: 'C', ar: 'ت' },
    tags: { en: ['a'], ar: ['أ'] },
    blocks: [m],
  });
  assert.equal(computeIsDirty(control.state, control.savedSnapshot, null), false);

  const afterMetric = {
    ...control.state,
    blocks: addLocaleListItem(control.state.blocks, m.id, 'en', 'items', { value: '10K+', label: 'Users' }),
  };
  assert.equal(computeIsDirty(afterMetric, control.savedSnapshot, null), true);
});

test('All four editorial blocks serialize cleanly via buildProjectJsonPayload', () => {
  const b1 = updateBlockContent([createEmptyBlock('heading_text', 0)], 'temp', 'en', {});
  const h = createEmptyBlock('heading_text', 0);
  const c = createEmptyBlock('color_palette', 1);
  const m = createEmptyBlock('metrics_strip', 2);
  const d = createEmptyBlock('divider', 3);

  let blocks = [h, c, m, d];
  blocks = updateBlockContent(blocks, h.id, 'en', { eyebrow: '01', heading: 'Overview', body: 'Copy' });
  blocks = addLocaleListItem(blocks, c.id, 'en', 'swatches', { hex: '#a8ff35', name: 'Lime', role: 'Accent' });
  blocks = addLocaleListItem(blocks, m.id, 'en', 'items', { value: '99.9%', label: 'Uptime' });
  blocks = updateBlockLayout(blocks, d.id, { width: 'full', gap: 'lg' });

  const payload = buildProjectJsonPayload({
    project_category_id: '1',
    slug: 'all-4-ed',
    template_type: 'case_study',
    title: { en: 'T', ar: 'ع' },
    description: { en: 'D', ar: 'و' },
    category_label: { en: 'C', ar: 'ت' },
    tags: { en: ['a'], ar: ['أ'] },
    blocks,
  });

  assert.equal(payload.blocks.length, 4);
  assert.equal(payload.blocks[0].content.en.heading, 'Overview');
  assert.equal(payload.blocks[1].content.en.swatches[0].hex, '#a8ff35');
  assert.equal(payload.blocks[2].content.en.items[0].value, '99.9%');
  assert.equal(payload.blocks[3].layout.width, 'full');
  assert.ok(b1);
});
