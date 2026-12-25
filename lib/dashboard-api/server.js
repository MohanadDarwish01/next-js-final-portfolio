import { cookies } from 'next/headers';
import {
  DASHBOARD_IMPERSONATING_COOKIE,
  DASHBOARD_TOKEN_COOKIE,
  LARAVEL_API_BASE_URL,
} from './config';

/**
 * Low-level server-side fetch to the Laravel API with Bearer token from HttpOnly cookie.
 *
 * @param {string} path - Relative path under /api/v1 (e.g. '/auth/me')
 * @param {object} [options]
 * @param {string} [options.method]
 * @param {any} [options.body]
 * @param {string|null} [options.token]
 * @param {string|null} [options.tenant]
 * @param {string|null} [options.lang]
 * @param {Record<string, string>} [options.headers]
 */
export async function laravelServerFetch(path, options = {}) {
  const cookieStore = await cookies();
  const token =
    options.token !== undefined
      ? options.token
      : cookieStore.get(DASHBOARD_TOKEN_COOKIE)?.value || null;
  const lang = options.lang || cookieStore.get('portfolio_lang')?.value || 'en';

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${LARAVEL_API_BASE_URL.replace(/\/+$/, '')}${normalizedPath}`;

  const headers = {
    Accept: 'application/json',
    'Accept-Language': lang,
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (options.tenant) {
    headers['X-Tenant'] = options.tenant;
  }

  const fetchInit = {
    method: options.method || 'GET',
    headers,
    cache: 'no-store',
  };

  if (options.body !== undefined && options.body !== null) {
    if (options.body instanceof FormData) {
      fetchInit.body = options.body;
    } else if (typeof options.body === 'string') {
      headers['Content-Type'] = headers['Content-Type'] || 'application/json';
      fetchInit.body = options.body;
    } else {
      headers['Content-Type'] = 'application/json';
      fetchInit.body = JSON.stringify(options.body);
    }
  }

  try {
    const res = await fetch(url, fetchInit);
    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

    return {
      ok: res.ok,
      status: res.status,
      data,
    };
  } catch {
    return {
      ok: false,
      status: 503,
      data: {
        message: 'Unable to reach the Portfolio API backend. Ensure Laravel is running.',
        code: 'BACKEND_UNREACHABLE',
      },
    };
  }
}

/**
 * Resolve the authenticated Studio Dashboard session on the server.
 *
 * @returns {Promise<{ user: import('./types').DashboardUser | null, isImpersonating: boolean }>}
 */
export async function getServerDashboardSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(DASHBOARD_TOKEN_COOKIE)?.value;
  const isImpersonating =
    cookieStore.get(DASHBOARD_IMPERSONATING_COOKIE)?.value === '1';

  if (!token) {
    return { user: null, isImpersonating: false };
  }

  const res = await laravelServerFetch('/auth/me', { token });

  if (!res.ok || !res.data?.user) {
    return { user: null, isImpersonating: false };
  }

  return {
    user: res.data.user,
    isImpersonating,
  };
}
