import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveBlockOutlineTitle,
  filterOutlineBlocks,
  resolveOutlineReorderByIds,
} from '../shared/blockOutlineUtils.js';
import {
  BUILDER_QUERY_SCHEMA,
  buildPostCreateProjectUrl,
} from '../shared/builderQueryUtils.js';

test('deriveBlockOutlineTitle handles active lang, EN fallback, and localized type fallback', () => {
  const block = {
    id: 'b1',
    type: 'heading_text',
    content: {
      en: { heading: 'English Heading', body: 'Body' },
      ar: { heading: 'عنوان عربي', body: '' },
    },
  };
  assert.equal(
    deriveBlockOutlineTitle(block, { editingLang: 'ar', uiLang: 'ar' }).title,
    'عنوان عربي',
  );
  assert.equal(
    deriveBlockOutlineTitle(
      { ...block, content: { en: { heading: 'Fallback EN' }, ar: { heading: '   ' } } },
      { editingLang: 'ar', uiLang: 'ar' },
    ).title,
    'Fallback EN',
  );
  assert.equal(
    deriveBlockOutlineTitle(
      { id: 'b2', type: 'divider', content: { en: {}, ar: {} } },
      { editingLang: 'en', uiLang: 'en' },
    ).title,
    'Divider',
  );
});

test('deriveBlockOutlineTitle preserves numeric zero and never leaks embed query tokens', () => {
  const metric = {
    id: 'm1',
    type: 'metrics_strip',
    content: { en: { heading: '', items: [{ value: 0, label: 'Errors' }] } },
  };
  assert.equal(deriveBlockOutlineTitle(metric).title, '0 Errors');

  const video = {
    id: 'v1',
    type: 'video_embed',
    embedUrl: 'https://www.youtube.com/watch?v=abc123&token=SECRET',
    content: { en: { title: '', caption: '' } },
  };
  const derived = deriveBlockOutlineTitle(video).title;
  assert.equal(derived.includes('SECRET'), false);
  assert.equal(derived.includes('token='), false);
  assert.equal(derived.includes('youtube.com'), true);
});

test('deriveBlockOutlineTitle strips raw HTML and rejects malformed objects', () => {
  const block = {
    id: 'h1',
    type: 'heading_text',
    content: { en: { heading: '<script>alert(1)</script>Hello' } },
  };
  assert.equal(deriveBlockOutlineTitle(block).title.includes('<script>'), false);

  const malformed = {
    id: 'x1',
    type: 'heading_text',
    content: { en: { heading: { bad: true } } },
  };
  assert.equal(deriveBlockOutlineTitle(malformed).title.includes('[object Object]'), false);
});

test('filterOutlineBlocks preserves original indices and matches title/type/position', () => {
  const blocks = [
    { id: 'a', type: 'full_image', content: { en: { caption: 'Hero Shot' } } },
    { id: 'b', type: 'heading_text', content: { en: { heading: 'Process' } } },
  ];
  const filtered = filterOutlineBlocks(blocks, 'process');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].originalIndex, 1);
  assert.equal(filtered[0].position, '02');
});

test('resolveOutlineReorderByIds handles before/after and rejects invalid/no-op moves', () => {
  const blocks = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(resolveOutlineReorderByIds(blocks, 'a', 'c', 'after'), {
    fromIndex: 0,
    toIndex: 2,
  });
  assert.deepEqual(resolveOutlineReorderByIds(blocks, 'c', 'a', 'before'), {
    fromIndex: 2,
    toIndex: 0,
  });
  assert.equal(resolveOutlineReorderByIds(blocks, 'a', 'a', 'before'), null);
  assert.equal(resolveOutlineReorderByIds(blocks, 'a', 'b', 'before'), null);
  assert.equal(resolveOutlineReorderByIds(blocks, 'missing', 'b', 'after'), null);
});

test('BUILDER_QUERY_SCHEMA includes library param and preserves it post-create', () => {
  assert.equal(BUILDER_QUERY_SCHEMA.library.defaultValue, 'blocks');
  assert.equal(
    buildPostCreateProjectUrl('42', '?library=outline&lang=ar', []),
    '/dashboard/projects/42?lang=ar&library=outline',
  );
});
