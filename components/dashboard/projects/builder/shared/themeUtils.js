import { THEME_DISPLAY_DEFAULTS } from '../builderSerializer.js';
import {
  HEX_COLOR_REGEX,
  isValidHexColor as isStrictHexColor,
} from '../builderValidation.js';

export { HEX_COLOR_REGEX, isStrictHexColor as isValidHexColor };

export const ALLOWED_THEME_KEYS = new Set([
  'accentColor',
  'coverOverlay',
  'showToc',
]);

/**
 * UI-only convenience presets. Never persisted as separate keys.
 */
export const ACCENT_PRESETS = Object.freeze([
  '#a8ff35',
  '#38bdf8',
  '#f59e0b',
  '#f43f5e',
  '#a78bfa',
  '#34d399',
]);

/**
 * Validates optional theme HEX values (`null`, `undefined`, or `''` allowed;
 * non-empty values must be valid 3, 4, 6, or 8-digit HEX).
 */
export function isValidThemeHexColor(value) {
  if (value === null || value === undefined || value === '') return true;
  return isStrictHexColor(value);
}

/**
 * Returns a 6-digit #rrggbb value safe for native `<input type="color">`
 * without mutating the user's stored shorthand (`#rgb`/`#rgba`) or alpha (`#rrggbbaa`) value.
 */
export function toColorPickerValue(
  value,
  fallback = THEME_DISPLAY_DEFAULTS.accentColor
) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!isStrictHexColor(trimmed)) return fallback;

  const clean = trimmed.slice(1).toLowerCase();
  if (clean.length === 3 || clean.length === 4) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`;
  }
  if (clean.length === 6 || clean.length === 8) {
    return `#${clean.slice(0, 6)}`;
  }
  return fallback;
}

/**
 * Parse 3, 4, 6, or 8-digit HEX into RGBA and composite over `backdropRgb`
 * (defaults to studio surface `#161b16`).
 */
export function parseHexToRgba(hex, backdropRgb = { r: 22, g: 27, b: 22 }) {
  if (!isStrictHexColor(hex)) return null;
  const clean = hex.trim().slice(1);
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 1;

  if (clean.length === 3 || clean.length === 4) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
    if (clean.length === 4) {
      a = parseInt(clean[3] + clean[3], 16) / 255;
    }
  } else if (clean.length === 6 || clean.length === 8) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
    if (clean.length === 8) {
      a = parseInt(clean.slice(6, 8), 16) / 255;
    }
  }

  return {
    r: Math.round(r * a + backdropRgb.r * (1 - a)),
    g: Math.round(g * a + backdropRgb.g * (1 - a)),
    b: Math.round(b * a + backdropRgb.b * (1 - a)),
  };
}

export function getRelativeLuminance({ r, g, b }) {
  const toLinear = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * WCAG 2.1 contrast-based readable foreground selection (`#080a08` vs `#ffffff`).
 */
export function getReadableTextColor(hex, backdropRgb = { r: 22, g: 27, b: 22 }) {
  const rgb = parseHexToRgba(hex, backdropRgb);
  if (!rgb) return '#ffffff';
  const lBg = getRelativeLuminance(rgb);
  const lWhite = 1.0;
  const lDark = getRelativeLuminance({ r: 8, g: 10, b: 8 });
  const contrastWhite =
    (Math.max(lBg, lWhite) + 0.05) / (Math.min(lBg, lWhite) + 0.05);
  const contrastDark =
    (Math.max(lBg, lDark) + 0.05) / (Math.min(lBg, lDark) + 0.05);
  return contrastDark > contrastWhite ? '#080a08' : '#ffffff';
}

/**
 * Parse a stored `coverOverlay` value (number or numeric string) into `[0, 1]`.
 * Returns `null` if missing or invalid without mutating persisted state.
 */
export function parseCoverOverlay(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'boolean') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 1) return null;
  return num;
}

/**
 * Immutably patch only verified editable `theme_settings` keys while
 * preserving existing unknown properties and avoiding no-op reference changes.
 */
export function updateThemeSettings(currentTheme, patch = {}) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    return currentTheme;
  }

  const filteredEntries = Object.entries(patch).filter(([key]) =>
    ALLOWED_THEME_KEYS.has(key)
  );
  if (filteredEntries.length === 0) {
    return currentTheme;
  }

  const isPlainObj =
    currentTheme !== null &&
    typeof currentTheme === 'object' &&
    !Array.isArray(currentTheme);

  const base = isPlainObj ? { ...currentTheme } : {};
  let changed = !isPlainObj;

  for (const [key, val] of filteredEntries) {
    if (base[key] !== val) {
      base[key] = val;
      changed = true;
    }
  }

  return changed ? base : currentTheme;
}

/**
 * Returns true only if `themeSettings` contains at least one of the 3
 * editable keys (`accentColor`, `coverOverlay`, `showToc`) so Reset is meaningful.
 */
export function hasResettableThemeSettings(currentTheme) {
  if (
    !currentTheme ||
    typeof currentTheme !== 'object' ||
    Array.isArray(currentTheme)
  ) {
    return false;
  }
  return (
    Object.prototype.hasOwnProperty.call(currentTheme, 'accentColor') ||
    Object.prototype.hasOwnProperty.call(currentTheme, 'coverOverlay') ||
    Object.prototype.hasOwnProperty.call(currentTheme, 'showToc')
  );
}

/**
 * Reset only the 3 verified theme keys.
 * Preserves any unknown server properties; returns `null` when no unknown keys exist
 * so `theme_settings: null` semantics remain intact.
 */
export function resetThemeSettings(currentTheme) {
  if (
    !currentTheme ||
    typeof currentTheme !== 'object' ||
    Array.isArray(currentTheme)
  ) {
    return currentTheme ?? null;
  }

  if (!hasResettableThemeSettings(currentTheme)) {
    return currentTheme;
  }

  const next = { ...currentTheme };
  delete next.accentColor;
  delete next.coverOverlay;
  delete next.showToc;

  if (Object.keys(next).length === 0) {
    return null;
  }

  return next;
}
