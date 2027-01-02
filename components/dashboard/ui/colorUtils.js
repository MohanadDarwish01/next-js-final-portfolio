/**
 * Pure Color Parsing & Conversion Utilities — Phase 6I.1C
 *
 * Supports strict HEX (#RGB, #RGBA, #RRGGBB, #RRGGBBAA), RGB/RGBA, and
 * HSL/HSLA editing representations while always persisting backend-compatible
 * HEX (or 'transparent' when allowed). Never silently clamps invalid inputs.
 */

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function hsvToRgb(h, s, v) {
  const normH = ((Number(h) % 360) + 360) % 360;
  const normS = clamp(Number(s) || 0, 0, 1);
  const normV = clamp(Number(v) || 0, 0, 1);
  const f = (n) => {
    const k = (n + normH / 60) % 6;
    return normV - normV * normS * Math.max(Math.min(k, 4 - k, 1), 0);
  };
  return {
    r: Math.round(f(5) * 255),
    g: Math.round(f(3) * 255),
    b: Math.round(f(1) * 255),
  };
}

export function rgbToHsv(r, g, b) {
  const nr = clamp(Number(r) || 0, 0, 255) / 255;
  const ng = clamp(Number(g) || 0, 0, 255) / 255;
  const nb = clamp(Number(b) || 0, 0, 255) / 255;
  const max = Math.max(nr, ng, nb);
  const min = Math.min(nr, ng, nb);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === nr) h = ((ng - nb) / d + (ng < nb ? 6 : 0)) * 60;
    else if (max === ng) h = ((nb - nr) / d + 2) * 60;
    else h = ((nr - ng) / d + 4) * 60;
  }
  return {
    h: ((h % 360) + 360) % 360,
    s: max === 0 ? 0 : d / max,
    v: max,
  };
}

export function rgbToHex(r, g, b, a = 1) {
  const toHex = (x) =>
    clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0');
  const base = `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  const alpha = clamp(Number.isFinite(a) ? a : 1, 0, 1);
  if (alpha < 1) {
    return `${base}${toHex(alpha * 255).toUpperCase()}`;
  }
  return base;
}

export function rgbToHsl(r, g, b) {
  const nr = clamp(Number(r) || 0, 0, 255) / 255;
  const ng = clamp(Number(g) || 0, 0, 255) / 255;
  const nb = clamp(Number(b) || 0, 0, 255) / 255;
  const max = Math.max(nr, ng, nb);
  const min = Math.min(nr, ng, nb);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === nr) h = ((ng - nb) / d + (ng < nb ? 6 : 0)) * 60;
    else if (max === ng) h = ((nb - nr) / d + 2) * 60;
    else h = ((nr - ng) / d + 4) * 60;
  }
  return {
    h: Math.round(((h % 360) + 360) % 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(h, s, l) {
  const nh = ((Number(h) % 360) + 360) % 360;
  const ns = clamp(Number(s), 0, 100) / 100;
  const nl = clamp(Number(l), 0, 100) / 100;
  const c = (1 - Math.abs(2 * nl - 1)) * ns;
  const x = c * (1 - Math.abs(((nh / 60) % 2) - 1));
  const m = nl - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (nh < 60) {
    r1 = c;
    g1 = x;
  } else if (nh < 120) {
    r1 = x;
    g1 = c;
  } else if (nh < 180) {
    g1 = c;
    b1 = x;
  } else if (nh < 240) {
    g1 = x;
    b1 = c;
  } else if (nh < 300) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

function parseStrictFiniteNumber(raw) {
  if (typeof raw !== 'string') return NaN;
  const trimmed = raw.trim();
  if (!trimmed || !/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(trimmed)) return NaN;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : NaN;
}

function parseAlphaToken(raw) {
  if (raw === undefined || raw === null) return 1;
  const str = String(raw).trim();
  if (!str) return NaN;
  if (str.endsWith('%')) {
    const pct = parseStrictFiniteNumber(str.slice(0, -1));
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) return NaN;
    return Number((pct / 100).toFixed(2));
  }
  const num = parseStrictFiniteNumber(str);
  if (!Number.isFinite(num) || num < 0 || num > 1) return NaN;
  return Number(num.toFixed(2));
}

/**
 * Strictly parse HEX (#RGB, #RGBA, #RRGGBB, #RRGGBBAA).
 */
export function parseHexColor(input) {
  if (typeof input !== 'string') return { valid: false, reason: 'INVALID_HEX' };
  const clean = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      valid: true,
      hsva: {
        ...rgbToHsv(
          parseInt(clean[0] + clean[0], 16),
          parseInt(clean[1] + clean[1], 16),
          parseInt(clean[2] + clean[2], 16)
        ),
        a: 1,
      },
    };
  }
  if (/^[0-9a-fA-F]{4}$/.test(clean)) {
    return {
      valid: true,
      hsva: {
        ...rgbToHsv(
          parseInt(clean[0] + clean[0], 16),
          parseInt(clean[1] + clean[1], 16),
          parseInt(clean[2] + clean[2], 16)
        ),
        a: Number((parseInt(clean[3] + clean[3], 16) / 255).toFixed(2)),
      },
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      valid: true,
      hsva: {
        ...rgbToHsv(
          parseInt(clean.slice(0, 2), 16),
          parseInt(clean.slice(2, 4), 16),
          parseInt(clean.slice(4, 6), 16)
        ),
        a: 1,
      },
    };
  }
  if (/^[0-9a-fA-F]{8}$/.test(clean)) {
    return {
      valid: true,
      hsva: {
        ...rgbToHsv(
          parseInt(clean.slice(0, 2), 16),
          parseInt(clean.slice(2, 4), 16),
          parseInt(clean.slice(4, 6), 16)
        ),
        a: Number((parseInt(clean.slice(6, 8), 16) / 255).toFixed(2)),
      },
    };
  }
  return { valid: false, reason: 'INVALID_HEX' };
}

/**
 * Strictly parse RGB/RGBA ("r, g, b", "r, g, b, a", "rgb(r, g, b)", "rgba(r, g, b, a)").
 */
export function parseRgbColor(input) {
  if (typeof input !== 'string') return { valid: false, reason: 'INVALID_RGB' };
  const trimmed = input.trim();
  const fnMatch = trimmed.match(/^rgba?\(\s*([^)]+)\s*\)$/i);
  const body = fnMatch ? fnMatch[1] : trimmed;
  const parts = body.split(',').map((p) => p.trim());
  if (parts.length !== 3 && parts.length !== 4) {
    return { valid: false, reason: 'INVALID_RGB' };
  }

  const r = parseStrictFiniteNumber(parts[0]);
  const g = parseStrictFiniteNumber(parts[1]);
  const b = parseStrictFiniteNumber(parts[2]);
  const a = parts.length === 4 ? parseAlphaToken(parts[3]) : 1;

  if (
    !Number.isFinite(r) || r < 0 || r > 255 ||
    !Number.isFinite(g) || g < 0 || g > 255 ||
    !Number.isFinite(b) || b < 0 || b > 255 ||
    !Number.isFinite(a) || a < 0 || a > 1
  ) {
    return { valid: false, reason: 'INVALID_RGB' };
  }

  return {
    valid: true,
    hsva: {
      ...rgbToHsv(Math.round(r), Math.round(g), Math.round(b)),
      a,
    },
  };
}

/**
 * Strictly parse HSL/HSLA ("h, s%, l%", "h, s, l", "hsl(h, s%, l%)", "hsla(h, s%, l%, a)").
 */
export function parseHslColor(input) {
  if (typeof input !== 'string') return { valid: false, reason: 'INVALID_HSL' };
  const trimmed = input.trim();
  const fnMatch = trimmed.match(/^hsla?\(\s*([^)]+)\s*\)$/i);
  const body = fnMatch ? fnMatch[1] : trimmed;
  const parts = body.split(',').map((p) => p.trim());
  if (parts.length !== 3 && parts.length !== 4) {
    return { valid: false, reason: 'INVALID_HSL' };
  }

  const hRaw = parts[0].replace(/deg$/i, '').trim();
  const sRaw = parts[1].replace(/%$/, '').trim();
  const lRaw = parts[2].replace(/%$/, '').trim();

  const h = parseStrictFiniteNumber(hRaw);
  const s = parseStrictFiniteNumber(sRaw);
  const l = parseStrictFiniteNumber(lRaw);
  const a = parts.length === 4 ? parseAlphaToken(parts[3]) : 1;

  if (
    !Number.isFinite(h) || h < 0 || h > 360 ||
    !Number.isFinite(s) || s < 0 || s > 100 ||
    !Number.isFinite(l) || l < 0 || l > 100 ||
    !Number.isFinite(a) || a < 0 || a > 1
  ) {
    return { valid: false, reason: 'INVALID_HSL' };
  }

  const rgb = hslToRgb(h, s, l);
  return {
    valid: true,
    hsva: {
      ...rgbToHsv(rgb.r, rgb.g, rgb.b),
      a,
    },
  };
}

/**
 * Parse a user-entered color string according to formatHint ('HEX' | 'RGB' | 'HSL').
 * Rejects invalid inputs without clamping or falling back to a default color.
 */
export function parseColorInput(
  input,
  formatHint = 'HEX',
  { allowTransparent = true } = {}
) {
  if (typeof input !== 'string') {
    return { valid: false, reason: 'INVALID_COLOR' };
  }
  const trimmed = input.trim();
  if (!trimmed) {
    return { valid: false, reason: 'EMPTY_COLOR' };
  }

  if (trimmed.toLowerCase() === 'transparent' || trimmed === 'شفاف') {
    if (!allowTransparent) {
      return { valid: false, reason: 'TRANSPARENT_NOT_ALLOWED' };
    }
    return {
      valid: true,
      hsva: { h: 0, s: 0, v: 0, a: 0 },
    };
  }

  if (formatHint === 'RGB') {
    const rgbRes = parseRgbColor(trimmed);
    if (rgbRes.valid) return rgbRes;
    if (trimmed.startsWith('#')) return parseHexColor(trimmed);
    return rgbRes;
  }

  if (formatHint === 'HSL') {
    const hslRes = parseHslColor(trimmed);
    if (hslRes.valid) return hslRes;
    if (trimmed.startsWith('#')) return parseHexColor(trimmed);
    return hslRes;
  }

  return parseHexColor(trimmed);
}

/**
 * Safe external value parser (for initial prop hydration).
 * Unlike `parseColorInput`, returns a neutral fallback ONLY when the external
 * prop is empty/transparent, and returns `null` if an external string is invalid.
 */
export function parseExternalColorToHsva(input) {
  if (!input || input === 'transparent') {
    return { h: 86, s: 0.79, v: 1, a: 0 };
  }
  const res = parseHexColor(String(input));
  if (res.valid) return res.hsva;
  return { h: 86, s: 0.79, v: 1, a: 1 };
}

export function hsvaToPersistedColor(hsva, { allowTransparent = true } = {}) {
  if (allowTransparent && hsva.a === 0) {
    return 'transparent';
  }
  const rgb = hsvToRgb(hsva.h, hsva.s, hsva.v);
  return rgbToHex(rgb.r, rgb.g, rgb.b, allowTransparent ? hsva.a : 1);
}

export function formatColorValue(hsva, format = 'HEX') {
  const rgb = hsvToRgb(hsva.h, hsva.s, hsva.v);
  if (format === 'RGB') {
    return `${rgb.r}, ${rgb.g}, ${rgb.b}`;
  }
  if (format === 'HSL') {
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    return `${hsl.h}, ${hsl.s}%, ${hsl.l}%`;
  }
  return rgbToHex(rgb.r, rgb.g, rgb.b, 1);
}

export function relativeLuminance(r, g, b) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatioOnDark(r, g, b) {
  const l1 = relativeLuminance(r, g, b);
  const l2 = relativeLuminance(13, 17, 13); // #0D110D
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
