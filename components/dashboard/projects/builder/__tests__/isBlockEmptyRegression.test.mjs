import test from 'node:test';
import assert from 'node:assert/strict';
import { canQuickDeleteBlock, isBlockEmpty } from '../blockMutations.js';
import { SUPPORTED_BLOCK_TYPES, createEmptyBlock } from '../blockRegistry.js';
import { buildPreviewToc } from '../shared/previewUtils.js';

test('isBlockEmpty treats freshly created supported blocks as empty except divider', () => {
  for (const type of SUPPORTED_BLOCK_TYPES) {
    const block = createEmptyBlock(type, 0);
    if (type === 'divider') {
      assert.equal(isBlockEmpty(block), false);
    } else {
      assert.equal(isBlockEmpty(block), true, `${type} should start empty`);
    }
  }
});

test('heading_text with meaningful eyebrow in either locale is NOT empty', () => {
  const enEyebrow = createEmptyBlock('heading_text', 0);
  enEyebrow.content.en.eyebrow = 'Chapter 01';
  assert.equal(isBlockEmpty(enEyebrow), false);

  const arEyebrow = createEmptyBlock('heading_text', 0);
  arEyebrow.content.ar.eyebrow = 'الفصل الأول';
  assert.equal(isBlockEmpty(arEyebrow), false);
});

test('video_embed and prototype_embed use title (not heading) for emptiness detection', () => {
  for (const type of ['video_embed', 'prototype_embed']) {
    const withTitleEn = createEmptyBlock(type, 0);
    withTitleEn.content.en.title = 'Walkthrough';
    assert.equal(isBlockEmpty(withTitleEn), false, `${type} with EN title should not be empty`);

    const withTitleAr = createEmptyBlock(type, 0);
    withTitleAr.content.ar.title = 'جولة مرئية';
    assert.equal(isBlockEmpty(withTitleAr), false, `${type} with AR title should not be empty`);

    const withUnknownHeading = createEmptyBlock(type, 0);
    withUnknownHeading.content.en.heading = 'Ignored legacy key';
    assert.equal(isBlockEmpty(withUnknownHeading), true, `${type} should ignore unsupported heading key`);
  }
});

test('isBlockEmpty preserves numeric zero, rejects NaN/Infinity and arbitrary metadata, and preserves media/embed/unsupported', () => {
  const zeroBlock = createEmptyBlock('heading_text', 0);
  zeroBlock.content.en.heading = 0;
  assert.equal(isBlockEmpty(zeroBlock), false);

  const nanBlock = createEmptyBlock('heading_text', 0);
  nanBlock.content.en.heading = Number.NaN;
  assert.equal(isBlockEmpty(nanBlock), true);

  const infBlock = createEmptyBlock('heading_text', 0);
  infBlock.content.en.body = Number.POSITIVE_INFINITY;
  assert.equal(isBlockEmpty(infBlock), true);

  const metaBlock = createEmptyBlock('full_image', 0);
  metaBlock.content.en.internalNote = 'not renderable';
  assert.equal(isBlockEmpty(metaBlock), true);

  const mediaBlock = createEmptyBlock('full_image', 0);
  mediaBlock.mediaIds = [42];
  assert.equal(isBlockEmpty(mediaBlock), false);

  const embedBlock = createEmptyBlock('video_embed', 0);
  embedBlock.embedUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  assert.equal(isBlockEmpty(embedBlock), false);

  assert.equal(
    isBlockEmpty({ id: 'legacy_1', type: 'hero', content: { en: {}, ar: {} } }),
    false
  );
});

test('Preview TOC entries match visible non-empty blocks including eyebrow and embed title blocks', () => {
  const emptyHeading = createEmptyBlock('heading_text', 0);
  const eyebrowHeading = createEmptyBlock('heading_text', 1);
  eyebrowHeading.content.en.eyebrow = 'Overview';
  const titledVideo = createEmptyBlock('video_embed', 2);
  titledVideo.content.en.title = 'Product Demo';

  const visibleBlocks = [emptyHeading, eyebrowHeading, titledVideo].filter(
    (b) => !isBlockEmpty(b)
  );
  assert.equal(visibleBlocks.length, 2);

  const toc = buildPreviewToc({
    blocks: visibleBlocks,
    chapters: [],
    lang: 'en',
    showToc: true,
  });
  assert.equal(toc.length, 1);
  assert.equal(toc[0].label, 'Product Demo');
});

test('canQuickDeleteBlock enforces readOnly and mutation/save/media locks', () => {
  assert.equal(canQuickDeleteBlock({}), true);
  assert.equal(canQuickDeleteBlock({ readOnly: true }), false);
  assert.equal(canQuickDeleteBlock({ blockMutationsDisabled: true }), false);
  assert.equal(canQuickDeleteBlock({ isSaving: true }), false);
  assert.equal(canQuickDeleteBlock({ isMediaBusy: true }), false);
  assert.equal(canQuickDeleteBlock({ partialSavePending: true }), false);
});
