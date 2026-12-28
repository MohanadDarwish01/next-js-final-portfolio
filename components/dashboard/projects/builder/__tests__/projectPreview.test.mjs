import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildPreviewToc,
  getPreviewBlockAnchorId,
  isSafeHttpUrl,
  resolveLocalizedArray,
  resolveLocalizedText,
  resolvePreviewTheme,
} from '../shared/previewUtils.js';
import { inspectEmbedUrl } from '../shared/embedUtils.js';

test('resolvePreviewTheme preserves explicit zero coverOverlay, explicit false showToc, and rejects invalid HEX', () => {
  const resolved = resolvePreviewTheme({
    accentColor: '#38bdf8',
    coverOverlay: 0,
    showToc: false,
  });
  assert.equal(resolved.accentColor, '#38bdf8');
  assert.equal(resolved.coverOverlay, 0);
  assert.equal(resolved.showToc, false);

  const invalidHex = resolvePreviewTheme({
    accentColor: '#12345',
    coverOverlay: '0.25',
    showToc: true,
  });
  assert.equal(invalidHex.accentColor, '#a8ff35');
  assert.equal(invalidHex.coverOverlay, 0.25);

  const defaults = resolvePreviewTheme(null);
  assert.equal(defaults.accentColor, '#a8ff35');
  assert.equal(defaults.coverOverlay, 0.45);
  assert.equal(defaults.showToc, true);
});

test('buildPreviewToc generates unique anchorIds even for duplicate/missing block IDs and respects showToc=false', () => {
  const blocks = [
    { id: 'b-1', type: 'full_image', content: { en: { caption: 'Ignore me' }, ar: {} } },
    { id: 'b-2', type: 'heading_text', content: { en: { heading: 'Overview' }, ar: { heading: 'نظرة عامة' } } },
    { id: 'b-2', type: 'heading_text', content: { en: { heading: 'Overview' }, ar: { heading: 'نظرة عامة' } } },
    { id: '', type: 'video_embed', content: { en: { title: 'Demo Video' }, ar: {} } },
    { id: 'b-5', type: 'heading_text', content: { en: { heading: '   ' }, ar: {} } },
  ];

  const tocEn = buildPreviewToc({ blocks, lang: 'en', showToc: true });
  assert.equal(tocEn.length, 3);
  assert.equal(tocEn[0].anchorId, getPreviewBlockAnchorId(blocks[1], 1));
  assert.equal(tocEn[1].anchorId, getPreviewBlockAnchorId(blocks[2], 2));
  assert.notEqual(tocEn[0].anchorId, tocEn[1].anchorId);
  assert.equal(tocEn[2].label, 'Demo Video');

  const tocAr = buildPreviewToc({ blocks, lang: 'ar', showToc: true });
  assert.equal(tocAr[0].label, 'نظرة عامة');
  assert.equal(tocAr[2].label, 'Demo Video'); // falls back to EN

  assert.deepEqual(buildPreviewToc({ blocks, lang: 'en', showToc: false }), []);
});

test('buildPreviewToc falls back to legacy chapters when blocks array is empty', () => {
  const chapters = [{ id: 'ch-1', title: { en: 'Challenge', ar: 'التحدي' } }];
  const toc = buildPreviewToc({ blocks: [], chapters, lang: 'en', showToc: true });
  assert.equal(toc.length, 1);
  assert.equal(toc[0].anchorId, 'preview-chapter-ch-1-0');
  assert.equal(toc[0].label, 'Challenge');
});

test('resolveLocalizedText, resolveLocalizedArray, and isSafeHttpUrl handle bilingual switching and credentials', () => {
  assert.equal(resolveLocalizedText({ en: 'Hello', ar: '' }, 'ar'), 'Hello');

  const tags = { en: ['Next.js', 'UI'], ar: ['نكست', 'واجهة'] };
  assert.deepEqual(resolveLocalizedArray(tags, 'en'), ['Next.js', 'UI']);
  assert.deepEqual(resolveLocalizedArray(tags, 'ar'), ['نكست', 'واجهة']);
  assert.deepEqual(resolveLocalizedArray({ en: ['Only EN'], ar: [] }, 'ar'), ['Only EN']);

  assert.equal(isSafeHttpUrl('https://example.com'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('https://user:pass@example.com'), false);
});

test('Interactive embed blocks in preview normalize YouTube, Vimeo, and Figma without autoplay', () => {
  const yt = inspectEmbedUrl('https://youtu.be/dQw4w9WgXcQ?t=30&autoplay=1', 'video_embed');
  assert.equal(yt.valid, true);
  assert.equal(yt.formatSupported, true);
  assert.equal(yt.previewUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ?start=30');
  assert.equal(yt.previewUrl.includes('autoplay'), false);

  const vimeo = inspectEmbedUrl('https://vimeo.com/123456789?autoplay=1', 'video_embed');
  assert.equal(vimeo.valid, true);
  assert.equal(vimeo.previewUrl, 'https://player.vimeo.com/video/123456789');

  const figma = inspectEmbedUrl('https://www.figma.com/proto/abc123XYZ/Flow', 'prototype_embed');
  assert.equal(figma.valid, true);
  assert.equal(figma.formatSupported, true);
  assert.equal(
    figma.previewUrl.startsWith('https://www.figma.com/embed?embed_host=share&url='),
    true
  );
});
