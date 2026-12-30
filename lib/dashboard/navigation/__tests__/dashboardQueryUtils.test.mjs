import test from 'node:test';
import assert from 'node:assert/strict';

import {
  areSearchParamsEqual,
  buildResetSearchParams,
  buildUpdatedSearchParams,
  cloneSearchParams,
  createDebouncedUpdater,
  getCanonicalQueryPatch,
  parseEnumParam,
  parsePositiveIntParam,
  parseQueryState,
  parseStringParam,
  resolveAuthoritativeFilterValue,
  serializeRelativeUrl,
} from '../dashboardQueryUtils.js';

const PROJECTS_SCHEMA = {
  search: { type: 'string', defaultValue: '', trim: true, maxLength: 80 },
  category: { type: 'string', defaultValue: 'all', trim: true },
  template: {
    type: 'enum',
    allowed: ['all', 'case_study', 'photoshoot', 'social_media', 'branding'],
    defaultValue: 'all',
  },
  view: {
    type: 'enum',
    allowed: ['grid', 'table'],
    defaultValue: 'grid',
  },
  page: {
    type: 'int',
    defaultValue: 1,
    min: 1,
    max: 500,
  },
};

const BUILDER_SCHEMA = {
  tab: {
    type: 'enum',
    allowed: ['project', 'block', 'theme', 'media'],
    defaultValue: 'project',
    history: 'push',
  },
  block: { type: 'string', defaultValue: '', trim: true },
  lang: { type: 'enum', allowed: ['en', 'ar'], defaultValue: 'en' },
  viewport: {
    type: 'enum',
    allowed: ['desktop', 'tablet', 'mobile'],
    defaultValue: 'desktop',
  },
};

test('1-3. Enum parsing handles valid values, invalid fallback, and missing fallback', () => {
  const allowed = ['7d', '30d', '90d'];
  assert.equal(parseEnumParam('7d', allowed, '30d'), '7d');
  assert.equal(parseEnumParam('90d', allowed, '30d'), '90d');
  assert.equal(parseEnumParam('invalid', allowed, '30d'), '30d');
  assert.equal(parseEnumParam('__proto__', allowed, '30d'), '30d');
  assert.equal(parseEnumParam(null, allowed, '30d'), '30d');
  assert.equal(parseEnumParam(undefined, allowed, '30d'), '30d');
});

test('4-6. String parsing handles empty strings, optional trimming, and maxLength', () => {
  assert.equal(parseStringParam('', { defaultValue: 'all', allowEmpty: false }), 'all');
  assert.equal(parseStringParam('', { defaultValue: '', allowEmpty: true }), '');
  assert.equal(parseStringParam('  branding  ', { trim: true }), 'branding');
  assert.equal(parseStringParam('  branding  ', { trim: false }), '  branding  ');
  assert.equal(parseStringParam('abcdef', { maxLength: 4 }), 'abcd');
  assert.equal(parseStringParam('  abcdef  ', { trim: true, maxLength: 4 }), 'abcd');
});

test('7-8. Positive integer parsing accepts valid integers and falls back on invalid inputs', () => {
  assert.equal(parsePositiveIntParam('1', { defaultValue: 1 }), 1);
  assert.equal(parsePositiveIntParam('42', { defaultValue: 1 }), 42);
  assert.equal(parsePositiveIntParam('0', { defaultValue: 1, min: 1 }), 1);
  assert.equal(parsePositiveIntParam('-5', { defaultValue: 1 }), 1);
  assert.equal(parsePositiveIntParam('3.14', { defaultValue: 1 }), 1);
  assert.equal(parsePositiveIntParam('12abc', { defaultValue: 1 }), 1);
  assert.equal(parsePositiveIntParam('999', { defaultValue: 1, max: 500 }), 1);
  assert.equal(parsePositiveIntParam(null, { defaultValue: 1 }), 1);
});

test('9-10. Default omission and explicit parameter removal', () => {
  const initial = new URLSearchParams('range=90d&utm_source=email');
  const omitted = buildUpdatedSearchParams(
    initial,
    { range: '30d' },
    { schema: { range: { type: 'enum', allowed: ['7d', '30d', '90d'], defaultValue: '30d' } } },
  );
  assert.equal(omitted.has('range'), false);
  assert.equal(omitted.get('utm_source'), 'email');

  const removed = buildUpdatedSearchParams(
    new URLSearchParams('tab=block&block=blk_1'),
    { block: null },
    { schema: BUILDER_SCHEMA },
  );
  assert.equal(removed.get('tab'), 'block');
  assert.equal(removed.has('block'), false);
});

test('11-12. Preserves unrelated parameters including repeated unrelated parameters', () => {
  const original = new URLSearchParams('tag=a&tag=b&debug=1&template=branding');
  const updated = buildUpdatedSearchParams(
    original,
    { template: 'case_study', view: 'table' },
    { schema: PROJECTS_SCHEMA },
  );

  assert.deepEqual(updated.getAll('tag'), ['a', 'b']);
  assert.equal(updated.get('debug'), '1');
  assert.equal(updated.get('template'), 'case_study');
  assert.equal(updated.get('view'), 'table');
});

test('13. Repeated owned parameters resolve first-wins and canonicalize to one value', () => {
  const raw = new URLSearchParams('view=table&view=grid&template=bad&template=branding&extra=1&extra=2');
  const { values, patch, needsUpdate } = getCanonicalQueryPatch(raw, PROJECTS_SCHEMA);

  assert.equal(values.view, 'table');
  assert.equal(values.template, 'all');
  assert.equal(needsUpdate, true);
  assert.deepEqual(patch, { template: null, view: 'table' });

  const normalized = buildUpdatedSearchParams(raw, patch, { schema: PROJECTS_SCHEMA });
  assert.deepEqual(normalized.getAll('view'), ['table']);
  assert.equal(normalized.has('template'), false);
  assert.deepEqual(normalized.getAll('extra'), ['1', '2']);
});

test('14-15. Arabic search and special characters round-trip cleanly without double encoding', () => {
  const arabic = 'هوية بصرية & تصميم + واجهات (2026) 100%';
  const updated = buildUpdatedSearchParams('', { search: arabic }, { schema: PROJECTS_SCHEMA });
  const serialized = updated.toString();

  // Standard URLSearchParams encodes once and decodes back identically.
  const reparsed = parseQueryState(serialized, PROJECTS_SCHEMA);
  assert.equal(reparsed.search, arabic);
});

test('16-17. Atomic multi-parameter patches and sequential updates preserve previous changes', () => {
  const step0 = new URLSearchParams('lang=ar&keep=yes');
  const atomic = buildUpdatedSearchParams(
    step0,
    { tab: 'block', block: 'blk_hero_1' },
    { schema: BUILDER_SCHEMA },
  );
  assert.equal(atomic.get('tab'), 'block');
  assert.equal(atomic.get('block'), 'blk_hero_1');
  assert.equal(atomic.get('lang'), 'ar');
  assert.equal(atomic.get('keep'), 'yes');

  // Sequential updates simulating reading latest updated params:
  const seq1 = buildUpdatedSearchParams(step0, { tab: 'media' }, { schema: BUILDER_SCHEMA });
  const seq2 = buildUpdatedSearchParams(seq1, { viewport: 'mobile' }, { schema: BUILDER_SCHEMA });
  assert.equal(seq2.get('tab'), 'media');
  assert.equal(seq2.get('viewport'), 'mobile');
  assert.equal(seq2.get('lang'), 'ar');
  assert.equal(seq2.get('keep'), 'yes');
});

test('18. Scoped filter reset clears only targeted keys while preserving view and unrelated params', () => {
  const current = new URLSearchParams('search=logo&category=design&template=branding&view=table&ref=nav');
  const reset = buildResetSearchParams(
    current,
    ['search', 'category', 'template'],
    PROJECTS_SCHEMA,
  );

  assert.equal(reset.has('search'), false);
  assert.equal(reset.has('category'), false);
  assert.equal(reset.has('template'), false);
  assert.equal(reset.get('view'), 'table');
  assert.equal(reset.get('ref'), 'nav');
});

test('19. Original URLSearchParams instance is never mutated', () => {
  const original = new URLSearchParams('range=7d&foo=bar');
  const snapshot = original.toString();

  const cloned = cloneSearchParams(original);
  cloned.set('range', '90d');
  const updated = buildUpdatedSearchParams(original, { range: '90d', extra: '1' });
  const reset = buildResetSearchParams(original, ['range']);

  assert.equal(original.toString(), snapshot);
  assert.notEqual(updated.toString(), snapshot);
  assert.notEqual(reset.toString(), snapshot);
});

test('20-21. No-op URL detection and pathname/hash preservation', () => {
  const current = new URLSearchParams('tab=block&block=b1');
  const same = buildUpdatedSearchParams(current, { tab: 'block' }, { schema: BUILDER_SCHEMA });
  assert.equal(areSearchParamsEqual(current, same), true);

  const urlWithHash = serializeRelativeUrl('/dashboard/projects/24', same, '#section-2');
  assert.equal(urlWithHash, '/dashboard/projects/24?tab=block&block=b1#section-2');

  const urlWithoutQuery = serializeRelativeUrl('/dashboard', new URLSearchParams(), '#top');
  assert.equal(urlWithoutQuery, '/dashboard#top');
});

test('22. Debounce updater schedules latest value, cancels cleanly, and flushes on demand', async () => {
  const calls = [];
  const debounced = createDebouncedUpdater((val) => calls.push(val), 25);

  debounced.schedule('a');
  debounced.schedule('ab');
  assert.equal(debounced.isPending(), true);
  debounced.cancel();
  assert.equal(debounced.isPending(), false);

  await new Promise((resolve) => setTimeout(resolve, 40));
  assert.deepEqual(calls, []);

  debounced.schedule('abc');
  debounced.flush();
  assert.equal(debounced.isPending(), false);
  assert.deepEqual(calls, ['abc']);

  debounced.schedule('abcd');
  await new Promise((resolve) => setTimeout(resolve, 40));
  assert.deepEqual(calls, ['abc', 'abcd']);
});

test('23. Overview range contract: parsing, invalid fallback, and default 30d omission', () => {
  const OVERVIEW_SCHEMA = {
    range: { type: 'enum', allowed: ['7d', '30d', '90d'], defaultValue: '30d' },
  };

  assert.deepEqual(parseQueryState('?range=7d', OVERVIEW_SCHEMA), { range: '7d' });
  assert.deepEqual(parseQueryState('?range=bad', OVERVIEW_SCHEMA), { range: '30d' });

  const canonicalInvalid = getCanonicalQueryPatch('?range=bad&utm=1', OVERVIEW_SCHEMA);
  assert.equal(canonicalInvalid.needsUpdate, true);
  assert.deepEqual(canonicalInvalid.patch, { range: null });

  const updated = buildUpdatedSearchParams('?range=90d&utm=1', { range: '30d' }, { schema: OVERVIEW_SCHEMA });
  assert.equal(updated.toString(), 'utm=1');
});

test('24. Deferred category validation preserves deep-link while loading/failed and cleans invalid authoritative IDs', () => {
  // While loading or failed, non-authoritative state preserves category ID
  const loadingResult = resolveAuthoritativeFilterValue('42', [], {
    defaultValue: 'all',
    isAuthoritative: false,
  });
  assert.deepEqual(loadingResult, { value: '42', isValid: true, shouldClean: false });

  // Authoritative list containing '42' validates it
  const validResult = resolveAuthoritativeFilterValue('42', ['12', '42'], {
    defaultValue: 'all',
    isAuthoritative: true,
  });
  assert.deepEqual(validResult, { value: '42', isValid: true, shouldClean: false });

  // Authoritative list (including empty list) without '42' falls back to 'all' and marks for cleanup
  const invalidResult = resolveAuthoritativeFilterValue('42', ['12', '15'], {
    defaultValue: 'all',
    isAuthoritative: true,
  });
  assert.deepEqual(invalidResult, { value: 'all', isValid: false, shouldClean: true });

  const emptyAuthoritative = resolveAuthoritativeFilterValue('42', [], {
    defaultValue: 'all',
    isAuthoritative: true,
  });
  assert.deepEqual(emptyAuthoritative, { value: 'all', isValid: false, shouldClean: true });
});

test('25. Projects filter combination, scoped reset preserving view, and deferred canonicalization keys', () => {
  const initial = new URLSearchParams('search=هوية&category=7&template=branding&view=table&ref=home');
  const parsed = parseQueryState(initial, PROJECTS_SCHEMA);
  assert.deepEqual(parsed, {
    search: 'هوية',
    category: '7',
    template: 'branding',
    view: 'table',
    page: 1,
  });

  // Canonicalize only non-category keys while category is still loading
  const preCatPatch = getCanonicalQueryPatch('?category=999&template=bad&view=table', PROJECTS_SCHEMA, {
    keys: ['search', 'template', 'view'],
  });
  assert.deepEqual(preCatPatch.patch, { template: null });

  // Scoped reset clears search/category/template while preserving view=table and ref=home
  const reset = buildResetSearchParams(initial, ['search', 'category', 'template'], PROJECTS_SCHEMA);
  assert.equal(reset.get('view'), 'table');
  assert.equal(reset.get('ref'), 'home');
  assert.equal(reset.has('search'), false);
  assert.equal(reset.has('category'), false);
  assert.equal(reset.has('template'), false);
});
