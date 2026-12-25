import { normalizeApiError } from './errors';

/**
 * Execute a client-side request against the Next.js Dashboard BFF endpoints.
 *
 * @param {string} url
 * @param {object} [options]
 * @param {string} [options.method]
 * @param {any} [options.body]
 * @param {string|null} [options.tenant]
 * @param {string|null} [options.lang]
 * @param {Record<string, string>} [options.headers]
 */
async function requestBff(url, options = {}) {
  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  if (options.tenant) {
    headers['X-Tenant'] = options.tenant;
  }

  if (options.lang) {
    headers['Accept-Language'] = options.lang;
  }

  const init = {
    method: options.method || 'GET',
    headers,
    credentials: 'same-origin',
  };

  if (options.body !== undefined && options.body !== null) {
    if (options.body instanceof FormData) {
      init.body = options.body;
    } else {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body);
    }
  }

  const res = await fetch(url, init);
  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await res.json().catch(() => null)
    : null;

  if (!res.ok) {
    throw normalizeApiError(res.status, payload);
  }

  return payload;
}

function toProxyUrl(path, params = null) {
  const cleanPath = path.replace(/^\/+/, '');
  const base = `/api/dashboard/proxy/${cleanPath}`;

  if (!params) return base;

  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value));
    }
  });

  const queryStr = qs.toString();
  return queryStr ? `${base}?${queryStr}` : base;
}

export const dashboardClient = {
  auth: {
    login: (credentials) =>
      requestBff('/api/dashboard/auth/login', {
        method: 'POST',
        body: credentials,
      }),
    logout: () =>
      requestBff('/api/dashboard/auth/logout', {
        method: 'POST',
      }),
    me: () => requestBff('/api/dashboard/auth/me'),
    stopImpersonation: () =>
      requestBff('/api/dashboard/auth/impersonation/stop', {
        method: 'POST',
      }),
  },

  get: (path, { params, tenant, lang } = {}) =>
    requestBff(toProxyUrl(path, params), { method: 'GET', tenant, lang }),

  post: (path, body, { params, tenant, lang } = {}) =>
    requestBff(toProxyUrl(path, params), { method: 'POST', body, tenant, lang }),

  put: (path, body, { params, tenant, lang } = {}) =>
    requestBff(toProxyUrl(path, params), { method: 'PUT', body, tenant, lang }),

  patch: (path, body, { params, tenant, lang } = {}) =>
    requestBff(toProxyUrl(path, params), { method: 'PATCH', body, tenant, lang }),

  del: (path, { params, tenant, lang } = {}) =>
    requestBff(toProxyUrl(path, params), { method: 'DELETE', tenant, lang }),
};
