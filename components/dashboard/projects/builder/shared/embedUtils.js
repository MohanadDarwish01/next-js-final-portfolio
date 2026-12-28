import { BUILDER_LIMITS } from '../blockRegistry.js';

const MAX_EMBED_URL_LENGTH = 500;
const RAW_HTML_REGEX = /<\s*(script|iframe|svg|object|embed|style|img|link|meta)\b|javascript\s*:|on[a-z]+\s*=/i;

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'youtu.be']);
const VIMEO_HOSTS = new Set(['vimeo.com', 'player.vimeo.com']);
const FIGMA_HOSTS = new Set(['figma.com', 'www.figma.com']);

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const VIMEO_ID_REGEX = /^\d{4,15}$/;
const VIMEO_HASH_REGEX = /^[a-zA-Z0-9]{6,32}$/;
const FIGMA_RESOURCE_PATH_REGEX = /^\/(file|design|proto|board|deck|slides)\/[a-zA-Z0-9_-]+/;

function failResult(errorCode) {
  return {
    isEmpty: false,
    valid: false,
    persistedValid: false,
    errorCode,
    provider: null,
    formatSupported: false,
    externalOnly: false,
    providerMismatch: false,
    normalizedUrl: null,
    previewUrl: null,
    canNormalize: false,
  };
}

/**
 * Parse YouTube `t` or `start` parameter into integer seconds (0..86400).
 * Returns null if missing or invalid.
 */
function parseYouTubeStartTime(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (/^\d+$/.test(trimmed)) {
    const secs = Number(trimmed);
    return secs > 0 && secs <= 86400 ? secs : null;
  }
  const match = trimmed.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!match || (!match[1] && !match[2] && !match[3])) return null;
  const total =
    Number(match[1] || 0) * 3600 +
    Number(match[2] || 0) * 60 +
    Number(match[3] || 0);
  return total > 0 && total <= 86400 ? total : null;
}

function extractYouTubeInfo(parsed) {
  const host = parsed.hostname.toLowerCase();
  let videoId = null;

  if (host === 'youtu.be') {
    const segs = parsed.pathname.split('/').filter(Boolean);
    if (segs.length === 1 && YOUTUBE_ID_REGEX.test(segs[0])) {
      videoId = segs[0];
    }
  } else if (parsed.pathname === '/watch') {
    const v = parsed.searchParams.get('v');
    if (v && YOUTUBE_ID_REGEX.test(v)) {
      videoId = v;
    }
  } else if (parsed.pathname.startsWith('/embed/')) {
    const segs = parsed.pathname.replace(/^\/embed\//, '').split('/').filter(Boolean);
    if (segs.length === 1 && YOUTUBE_ID_REGEX.test(segs[0])) {
      videoId = segs[0];
    }
  } else if (parsed.pathname.startsWith('/shorts/')) {
    const segs = parsed.pathname.replace(/^\/shorts\//, '').split('/').filter(Boolean);
    if (segs.length === 1 && YOUTUBE_ID_REGEX.test(segs[0])) {
      videoId = segs[0];
    }
  }

  if (!videoId) return null;

  const startSeconds =
    parseYouTubeStartTime(parsed.searchParams.get('start')) ??
    parseYouTubeStartTime(parsed.searchParams.get('t'));

  const canonical = new URL(`https://www.youtube.com/embed/${videoId}`);
  if (startSeconds !== null) {
    canonical.searchParams.set('start', String(startSeconds));
  }

  return canonical.toString();
}

function extractVimeoInfo(parsed) {
  const host = parsed.hostname.toLowerCase();
  const segs = parsed.pathname.split('/').filter(Boolean);
  let videoId = null;
  let hash = null;

  if (host === 'player.vimeo.com') {
    if (segs.length === 2 && segs[0] === 'video' && VIMEO_ID_REGEX.test(segs[1])) {
      videoId = segs[1];
    }
  } else if (host === 'vimeo.com') {
    if (segs.length === 1 && VIMEO_ID_REGEX.test(segs[0])) {
      videoId = segs[0];
    } else if (
      segs.length === 2 &&
      VIMEO_ID_REGEX.test(segs[0]) &&
      VIMEO_HASH_REGEX.test(segs[1])
    ) {
      videoId = segs[0];
      hash = segs[1];
    } else if (
      segs.length === 3 &&
      segs[0] === 'channels' &&
      VIMEO_ID_REGEX.test(segs[2])
    ) {
      videoId = segs[2];
    } else if (
      segs.length === 4 &&
      segs[0] === 'groups' &&
      segs[2] === 'videos' &&
      VIMEO_ID_REGEX.test(segs[3])
    ) {
      videoId = segs[3];
    }
  }

  if (!videoId) return null;

  const queryHash = parsed.searchParams.get('h');
  if (!hash && queryHash && VIMEO_HASH_REGEX.test(queryHash)) {
    hash = queryHash;
  }

  const canonical = new URL(`https://player.vimeo.com/video/${videoId}`);
  if (hash) {
    canonical.searchParams.set('h', hash);
  }
  return canonical.toString();
}

function extractFigmaInfo(parsed) {
  if (parsed.pathname === '/embed') {
    const nestedRaw = parsed.searchParams.get('url');
    if (!nestedRaw || RAW_HTML_REGEX.test(nestedRaw)) {
      return { validNested: false, previewUrl: null };
    }
    let nestedParsed;
    try {
      nestedParsed = new URL(nestedRaw);
    } catch {
      return { validNested: false, previewUrl: null };
    }
    if (
      nestedParsed.protocol !== 'https:' ||
      nestedParsed.username ||
      nestedParsed.password ||
      nestedParsed.port !== '' ||
      !FIGMA_HOSTS.has(nestedParsed.hostname.toLowerCase()) ||
      nestedParsed.pathname === '/embed' ||
      !FIGMA_RESOURCE_PATH_REGEX.test(nestedParsed.pathname)
    ) {
      return { validNested: false, previewUrl: null };
    }

    const cleanTarget = `${nestedParsed.origin}${nestedParsed.pathname}${nestedParsed.search}`;
    return {
      validNested: true,
      previewUrl: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(cleanTarget)}`,
    };
  }

  if (FIGMA_RESOURCE_PATH_REGEX.test(parsed.pathname)) {
    const cleanTarget = `${parsed.origin}${parsed.pathname}${parsed.search}`;
    return {
      validNested: true,
      previewUrl: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(cleanTarget)}`,
    };
  }

  return { validNested: true, previewUrl: null };
}

/**
 * Authoritative URL inspection utility for `video_embed` and `prototype_embed`.
 *
 * Separates:
 * - `valid` / `persistedValid`: compatible with the verified backend contract
 * - `provider`: recognized provider (`youtube`, `vimeo`, `figma`, or `null`)
 * - `formatSupported`: whether a safe canonical iframe `previewUrl` could be derived
 * - `previewUrl`: safe derived iframe URL (never falls back to arbitrary allowlisted paths)
 * - `externalOnly`: valid backend URL that cannot be safely iframe-rendered
 * - `providerMismatch`: provider does not match the current block type convention
 */
export function inspectEmbedUrl(rawUrl, expectedBlockType = null) {
  if (rawUrl === null || rawUrl === undefined || String(rawUrl).trim() === '') {
    return {
      isEmpty: true,
      valid: true,
      persistedValid: true,
      errorCode: null,
      provider: null,
      formatSupported: false,
      externalOnly: false,
      providerMismatch: false,
      normalizedUrl: null,
      previewUrl: null,
      canNormalize: false,
    };
  }

  const trimmed = String(rawUrl).trim();

  if (trimmed.length > MAX_EMBED_URL_LENGTH) {
    return failResult('URL_TOO_LONG');
  }

  if (RAW_HTML_REGEX.test(trimmed)) {
    return failResult('UNSAFE_MARKUP');
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return failResult('INVALID_URL');
  }

  if (parsed.protocol !== 'https:') {
    return failResult('HTTPS_REQUIRED');
  }

  if (parsed.username || parsed.password) {
    return failResult('CREDENTIALS_NOT_ALLOWED');
  }

  if (parsed.port !== '') {
    return failResult('PORT_NOT_ALLOWED');
  }

  const host = parsed.hostname.toLowerCase();
  if (!BUILDER_LIMITS.allowedEmbedHosts.includes(host)) {
    return failResult('HOST_NOT_ALLOWED');
  }

  let provider = null;
  let derivedPreviewUrl = null;

  if (YOUTUBE_HOSTS.has(host)) {
    provider = 'youtube';
    derivedPreviewUrl = extractYouTubeInfo(parsed);
  } else if (VIMEO_HOSTS.has(host)) {
    provider = 'vimeo';
    derivedPreviewUrl = extractVimeoInfo(parsed);
  } else if (FIGMA_HOSTS.has(host)) {
    provider = 'figma';
    const figma = extractFigmaInfo(parsed);
    if (!figma.validNested) {
      return failResult('INVALID_NESTED_FIGMA_URL');
    }
    derivedPreviewUrl = figma.previewUrl;
  }

  const formatSupported = Boolean(derivedPreviewUrl);
  const canPersistNormalized =
    formatSupported &&
    derivedPreviewUrl.length <= MAX_EMBED_URL_LENGTH &&
    BUILDER_LIMITS.allowedEmbedHosts.includes(
      new URL(derivedPreviewUrl).hostname.toLowerCase()
    );

  const normalizedUrl = canPersistNormalized ? derivedPreviewUrl : null;
  const providerMismatch =
    (expectedBlockType === 'video_embed' && provider === 'figma') ||
    (expectedBlockType === 'prototype_embed' &&
      (provider === 'youtube' || provider === 'vimeo'));

  return {
    isEmpty: false,
    valid: true,
    persistedValid: true,
    errorCode: null,
    provider,
    formatSupported,
    externalOnly: !formatSupported,
    providerMismatch,
    normalizedUrl,
    previewUrl: derivedPreviewUrl,
    canNormalize: Boolean(normalizedUrl && normalizedUrl !== trimmed),
  };
}
