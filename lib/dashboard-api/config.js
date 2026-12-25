export const LARAVEL_API_BASE_URL =
  process.env.LARAVEL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:8000/api/v1';

export const DASHBOARD_TOKEN_COOKIE = 'studio_cms_token';
export const DASHBOARD_ADMIN_BACKUP_COOKIE = 'studio_cms_admin_backup_token';
export const DASHBOARD_IMPERSONATING_COOKIE = 'studio_cms_impersonating';

export function getAuthCookieOptions(maxAgeSeconds = 60 * 60 * 24 * 7) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export function getClearCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}
