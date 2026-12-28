import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getReadableTextColor,
  hasResettableThemeSettings,
  isValidThemeHexColor,
  parseCoverOverlay,
  resetThemeSettings,
  toColorPickerValue,
  updateThemeSettings,
} from '../shared/themeUtils.js';
import {
  buildProjectJsonPayload,
  hydrateProjectState,
  planProjectSave,
} from '../builderSerializer.js';
import { validateProjectState } from '../builderValidation.js';
import { computeIsDirty, createInitialBuilderControl } from '../useBuilderState.js';

function makeValidState(themeSettings = null) {
  return {
    project_category_id: '1',
    slug: 'theme-demo',
    title: { en: 'T', ar: 'ع' },
    description: { en: 'D', ar: 'و' },
    category_label: { en: 'C', ar: 'ت' },
    tags: { en: ['x'], ar: ['س'] },
    chapters: [],
    blocks: [],
    theme_settings: themeSettings,
  };
}

test('HEX validation accepts 3, 4, 6, 8-digit values and rejects 5 and 7-digit values', () => {
  assert.equal(isValidThemeHexColor('#a8ff35'), true);
  assert.equal(isValidThemeHexColor('#abc'), true);
  assert.equal(isValidThemeHexColor('#abcd'), true);
  assert.equal(isValidThemeHexColor('#aabbcc80'), true);
  assert.equal(isValidThemeHexColor(null), true);
  assert.equal(isValidThemeHexColor(''), true);

  assert.equal(isValidThemeHexColor('#12345'), false);
  assert.equal(isValidThemeHexColor('#1234567'), false);
  assert.equal(isValidThemeHexColor('not-a-hex'), false);

  assert.equal(toColorPickerValue('#abc'), '#aabbcc');
  assert.equal(toColorPickerValue('#abcd'), '#aabbcc');
  assert.equal(toColorPickerValue('#a8ff35'), '#a8ff35');
  assert.equal(toColorPickerValue('#38bdf880'), '#38bdf8');
  assert.equal(toColorPickerValue('#12345'), '#a8ff35');
});

test('WCAG contrast utility handles light, dark, and alpha colors', () => {
  assert.equal(getReadableTextColor('#a8ff35'), '#080a08');
  assert.equal(getReadableTextColor('#101410'), '#ffffff');
  // Low-alpha white over dark studio backdrop (#161b16) stays dark enough to need white text
  assert.equal(getReadableTextColor('#ffffff20'), '#ffffff');
});

test('updateThemeSettings rejects unsupported keys, preserves unknown keys, and avoids no-op dirty updates', () => {
  const original = { accentColor: '#a8ff35', customFontScale: 'lg' };

  const ignored = updateThemeSettings(original, { unsupportedKey: 'bad' });
  assert.equal(ignored, original);

  const noop = updateThemeSettings(original, { accentColor: '#a8ff35' });
  assert.equal(noop, original);

  const next = updateThemeSettings(original, { coverOverlay: 0, showToc: false, rogue: 123 });
  assert.equal(original.coverOverlay, undefined);
  assert.equal(next.coverOverlay, 0);
  assert.equal(next.showToc, false);
  assert.equal(next.customFontScale, 'lg');
  assert.equal('rogue' in next, false);
});

test('parseCoverOverlay preserves explicit 0 and numeric strings, and rejects invalid ranges', () => {
  assert.equal(parseCoverOverlay(0), 0);
  assert.equal(parseCoverOverlay('0.45'), 0.45);
  assert.equal(parseCoverOverlay(1), 1);
  assert.equal(parseCoverOverlay(null), null);
  assert.equal(parseCoverOverlay(-0.1), null);
  assert.equal(parseCoverOverlay(1.5), null);
  assert.equal(parseCoverOverlay(true), null);
  assert.equal(parseCoverOverlay('abc'), null);
});

test('resetThemeSettings clears verified keys to null when empty, preserves unknown keys, and detects resettable state', () => {
  assert.equal(hasResettableThemeSettings(null), false);
  assert.equal(hasResettableThemeSettings({ customFontScale: 'lg' }), false);
  assert.equal(hasResettableThemeSettings({ accentColor: '#38bdf8' }), true);

  assert.equal(
    resetThemeSettings({ accentColor: '#38bdf8', coverOverlay: 0.5, showToc: false }),
    null
  );

  const onlyUnknown = { customFontScale: 'lg' };
  assert.equal(resetThemeSettings(onlyUnknown), onlyUnknown);

  const withExtra = resetThemeSettings({
    accentColor: '#38bdf8',
    coverOverlay: 0,
    showToc: false,
    customFontScale: 'lg',
  });
  assert.deepEqual(withExtra, { customFontScale: 'lg' });
});

test('theme_settings hydration, validation, dirty tracking, and two-step save planning', () => {
  const raw = {
    id: 10,
    ...makeValidState({ accentColor: '#38bdf8', coverOverlay: 0, showToc: false, customFontScale: 'lg' }),
  };

  const control = createInitialBuilderControl(raw, { isNew: false });
  assert.equal(computeIsDirty(control.state, control.savedSnapshot, null), false);

  const payload = buildProjectJsonPayload(control.state);
  assert.equal(payload.theme_settings.accentColor, '#38bdf8');
  assert.equal(payload.theme_settings.coverOverlay, 0);
  assert.equal(payload.theme_settings.showToc, false);
  assert.equal(payload.theme_settings.customFontScale, 'lg');

  // Invalid 5-digit hex and out-of-range overlay fail save-time validation
  const invalidRes = validateProjectState(
    makeValidState({ accentColor: '#12345', coverOverlay: 1.4, showToc: 'yes' })
  );
  assert.equal(invalidRes.valid, false);
  assert.equal(invalidRes.errors['theme_settings.accentColor'], 'INVALID_HEX');
  assert.equal(invalidRes.errors['theme_settings.coverOverlay'], 'INVALID_RANGE');
  assert.equal(invalidRes.errors['theme_settings.showToc'], 'INVALID_BOOLEAN');

  // Theme-only change triggers single_json; theme + thumbnail triggers multipart_thumbnail_then_json
  const themeOnlyPlan = planProjectSave({
    isNew: false,
    state: control.state,
    baselineState: hydrateProjectState({ ...raw, theme_settings: null }),
    thumbnailFile: null,
  });
  assert.equal(themeOnlyPlan.strategy, 'single_json');

  const thumbPlan = planProjectSave({
    isNew: false,
    state: control.state,
    baselineState: hydrateProjectState({ ...raw, theme_settings: null }),
    thumbnailFile: { name: 'cover.png', type: 'image/png', size: 1024 },
  });
  assert.equal(thumbPlan.strategy, 'multipart_thumbnail_then_json');
});
