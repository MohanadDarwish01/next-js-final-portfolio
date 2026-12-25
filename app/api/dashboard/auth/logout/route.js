import { NextResponse } from 'next/server';
import {
  DASHBOARD_ADMIN_BACKUP_COOKIE,
  DASHBOARD_IMPERSONATING_COOKIE,
  DASHBOARD_TOKEN_COOKIE,
  getClearCookieOptions,
} from '@/lib/dashboard-api/config';
import { laravelServerFetch } from '@/lib/dashboard-api/server';

export async function POST() {
  await laravelServerFetch('/auth/logout', {
    method: 'POST',
  });

  const response = NextResponse.json({ message: 'Logged out.' });
  const clearOpts = getClearCookieOptions();

  response.cookies.set(DASHBOARD_TOKEN_COOKIE, '', clearOpts);
  response.cookies.set(DASHBOARD_ADMIN_BACKUP_COOKIE, '', clearOpts);
  response.cookies.set(DASHBOARD_IMPERSONATING_COOKIE, '', clearOpts);

  return response;
}
