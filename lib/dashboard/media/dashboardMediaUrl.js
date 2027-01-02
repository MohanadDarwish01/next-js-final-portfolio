const ALLOWED_IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.avif',
]);

const LOCAL_LOOPBACK_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '::1',
  '[::1]',
]);

/**
 * Validates and normalizes `path` segments from `/api/dashboard/media/[...path]`.
 * Rejects traversal, backslashes, null bytes, encoded slashes, and non-image or SVG extensions.
 * Returns `{ valid: true, encodedPath }` or `{ valid: false, reason }`.
 */
export function validateDashboardMediaProxySegments(segments) {
  if (!Array.isArray(segments) || segments.length === 0) {
    return { valid: false, reason: 'EMPTY_PATH' };
  }

  const normalizedSegments = [];
  for (const rawSeg of segments) {
    if (typeof rawSeg !== 'string' || !rawSeg) {
      return { valid: false, reason: 'INVALID_SEGMENT' };
    }

    let decoded;
    try {
      decoded = decodeURIComponent(rawSeg);
    } catch {
      return { valid: false, reason: 'MALFORMED_ENCODING' };
    }

    if (
      !decoded ||
      decoded === '.' ||
      decoded === '..' ||
      decoded.includes('..') ||
      decoded.includes('/') ||
      decoded.includes('\\') ||
      decoded.includes('\0')
    ) {
      return { valid: false, reason: 'FORBIDDEN_TRAVERSAL' };
    }

    normalizedSegments.push(encodeURIComponent(decoded));
  }

  const lastDecoded = decodeURIComponent(
    normalizedSegments[normalizedSegments.length - 1]
  ).toLowerCase();
  const dotIdx = lastDecoded.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lastDecoded.slice(dotIdx) : '';
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    return { valid: false, reason: 'UNSUPPORTED_EXTENSION' };
  }

  return {
    valid: true,
    encodedPath: normalizedSegments.join('/'),
  };
}

/**
 * Builds the strict upstream Laravel `/storage/...` URL from validated segments
 * and the server-configured `LARAVEL_API_BASE_URL`.
 */
export function buildTrustedLaravelMediaUrl(segments, laravelApiBaseUrl) {
  const check = validateDashboardMediaProxySegments(segments);
  if (!check.valid) return null;

  try {
    const base = new URL(laravelApiBaseUrl);
    if (base.protocol !== 'http:' && base.protocol !== 'https:') return null;
    return `${base.origin}/storage/${check.encodedPath}`;
  } catch {
    return null;
  }
}

/**
 * Resolves a dashboard media URL for display without mutating persisted data.
 * - Preserves `blob:` preview URLs and already-proxied `/api/dashboard/media/...` URLs.
 * - Rewrites trusted local Laravel `/storage/...` URLs (including `localhost` / `127.0.0.1`)
 *   into same-origin `/api/dashboard/media/...` URLs so LAN/mobile devices can load them.
 * - Preserves valid external `https:`/`http:` URLs and rejects unsafe schemes.
 */
export function resolveDashboardMediaUrl(rawUrl, configuredApiUrl = null) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('blob:')) {
    return trimmed;
  }

  if (trimmed.startsWith('/api/dashboard/media/')) {
    return trimmed;
  }

  if (trimmed.startsWith('/storage/')) {
    const rawSubpath = trimmed.slice('/storage/'.length).split('?')[0].split('#')[0];
    const check = validateDashboardMediaProxySegments(rawSubpath.split('/'));
    return check.valid ? `/api/dashboard/media/${check.encodedPath}` : null;
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  let configuredOrigin = null;
  if (typeof configuredApiUrl === 'string' && configuredApiUrl.trim()) {
    try {
      configuredOrigin = new URL(configuredApiUrl.trim()).origin;
    } catch {
      configuredOrigin = null;
    }
  }

  const isLocalBackendHost = LOCAL_LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase());
  const matchesConfiguredOrigin =
    Boolean(configuredOrigin) && parsed.origin === configuredOrigin;

  if (isLocalBackendHost || matchesConfiguredOrigin) {
    if (!parsed.pathname.startsWith('/storage/')) {
      return null;
    }
    const rawSubpath = parsed.pathname.slice('/storage/'.length);
    const check = validateDashboardMediaProxySegments(rawSubpath.split('/'));
    return check.valid ? `/api/dashboard/media/${check.encodedPath}` : null;
  }

  return trimmed;
}
