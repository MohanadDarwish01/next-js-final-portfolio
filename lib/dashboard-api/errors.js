/**
 * Normalized API Error for Studio Dashboard requests (401, 403, 404, 422, 429, 5xx).
 */
export class DashboardApiError extends Error {
  /**
   * @param {object} params
   * @param {number} params.status
   * @param {string} params.message
   * @param {string|null} [params.code]
   * @param {Record<string, string[]>|null} [params.errors]
   */
  constructor({ status, message, code = null, errors = null }) {
    super(message);
    this.name = 'DashboardApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

const DEFAULT_MESSAGES = {
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource could not be found.',
  422: 'Please check the highlighted validation errors.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'An unexpected server error occurred.',
};

/**
 * Normalize Laravel API error responses into a predictable shape.
 *
 * @param {number} status
 * @param {any} payload
 */
export function normalizeApiError(status, payload = null) {
  const message =
    (typeof payload?.message === 'string' && payload.message.trim()) ||
    DEFAULT_MESSAGES[status] ||
    DEFAULT_MESSAGES[500];

  const code = typeof payload?.code === 'string' ? payload.code : null;
  const errors =
    payload?.errors && typeof payload.errors === 'object'
      ? payload.errors
      : null;

  return new DashboardApiError({ status, message, code, errors });
}
