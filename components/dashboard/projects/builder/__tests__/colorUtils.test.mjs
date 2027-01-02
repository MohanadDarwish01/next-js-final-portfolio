import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatColorValue,
  hsvToRgb,
  hsvaToPersistedColor,
  parseColorInput,
  parseHexColor,
  parseHslColor,
  parseRgbColor,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
} from '../../../ui/colorUtils.js';

test('parseHexColor accepts valid #RGB, #RGBA, #RRGGBB, #RRGGBBAA and rejects malformed HEX', () => {
  assert.equal(parseHexColor('#A8FF35').valid, true);
  assert.equal(parseHexColor('fff').valid, true);
  assert.equal(parseHexColor('#0f08').valid, true);
  assert.equal(parseHexColor('#A8FF3580').valid, true);

  assert.equal(parseHexColor('#GGGGGG').valid, false);
  assert.equal(parseHexColor('#12345').valid, false);
  assert.equal(parseHexColor('').valid, false);
  assert.equal(parseHexColor('not-a-color').valid, false);
});

test('parseRgbColor validates ranges, finite numbers, and alpha', () => {
  const ok1 = parseRgbColor('168, 255, 53');
  assert.equal(ok1.valid, true);
  assert.equal(hsvaToPersistedColor(ok1.hsva), '#A8FF35');

  const ok2 = parseRgbColor('rgba(255, 0, 0, 0.5)');
  assert.equal(ok2.valid, true);
  assert.equal(ok2.hsva.a, 0.5);

  assert.equal(parseRgbColor('256, 0, 0').valid, false);
  assert.equal(parseRgbColor('-1, 0, 0').valid, false);
  assert.equal(parseRgbColor('10, 20').valid, false);
  assert.equal(parseRgbColor('NaN, 0, 0').valid, false);
});

test('parseHslColor validates ranges, percentages, and alpha', () => {
  const ok1 = parseHslColor('120, 100%, 50%');
  assert.equal(ok1.valid, true);
  assert.equal(hsvaToPersistedColor(ok1.hsva), '#00FF00');

  const ok2 = parseHslColor('hsla(0, 100%, 50%, 0.5)');
  assert.equal(ok2.valid, true);
  assert.equal(ok2.hsva.a, 0.5);

  assert.equal(parseHslColor('361, 50%, 50%').valid, false);
  assert.equal(parseHslColor('120, 101%, 50%').valid, false);
  assert.equal(parseHslColor('120, 50%, -5%').valid, false);
});

test('parseColorInput rejects invalid values without overwriting and handles transparent', () => {
  assert.equal(parseColorInput('invalid', 'HEX').valid, false);
  assert.equal(parseColorInput('999, 0, 0', 'RGB').valid, false);
  assert.equal(parseColorInput('0, 200%, 50%', 'HSL').valid, false);

  const trans = parseColorInput('transparent', 'HEX', { allowTransparent: true });
  assert.equal(trans.valid, true);
  assert.equal(hsvaToPersistedColor(trans.hsva, { allowTransparent: true }), 'transparent');

  const transDisallowed = parseColorInput('transparent', 'HEX', { allowTransparent: false });
  assert.equal(transDisallowed.valid, false);
});

test('black, white, gray, and format display conversions produce zero NaN and zero color drift', () => {
  for (const hex of ['#000000', '#FFFFFF', '#808080', '#A8FF35']) {
    const parsed = parseHexColor(hex);
    assert.equal(parsed.valid, true);
    const rgb = hsvToRgb(parsed.hsva.h, parsed.hsva.s, parsed.hsva.v);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    assert.equal(Number.isFinite(hsl.h), true);
    assert.equal(Number.isFinite(hsl.s), true);
    assert.equal(Number.isFinite(hsl.l), true);
    assert.equal(rgbToHex(rgb.r, rgb.g, rgb.b, 1), hex);
    assert.equal(formatColorValue(parsed.hsva, 'HEX'), hex);
  }

  // Round-trip rgbToHsv -> hsvToRgb
  const round = hsvToRgb(...Object.values(rgbToHsv(128, 64, 192)));
  assert.deepEqual(round, { r: 128, g: 64, b: 192 });
});
