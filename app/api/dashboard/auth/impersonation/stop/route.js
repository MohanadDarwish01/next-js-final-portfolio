import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  DASHBOARD_ADMIN_BACKUP_COOKIE,
  DASHBOARD_IMPERSONATING_COOKIE,
  DASHBOARD_TOKEN_COOKIE,
  getAuthCookieOptions,
  getClearCookieOptions,
} from '@/lib/dashboard-api/config';
import { laravelServerFetch } from '@/lib/dashboard-api/server';

export async function POST() {
  const cookieStore = await cookies();
  const currentToken = cookieStore.get(DASHBOARD_TOKEN_COOKIE)?.value;
  const backupAdminToken = cookieStore.get(DASHBOARD_ADMIN_BACKUP_COOKIE)?.value;

  if (!currentToken) {
    return NextResponse.json({ message: 'Unauthenticated.' }, { status: 401 });
  }

  const res = await laravelServerFetch('/auth/impersonation/stop', {
    method: 'POST',
    token: currentToken,
  });

  if (!res.ok && res.status !== 401) {
    return NextResponse.json(
      res.data || { message: 'Unable to stop impersonation.' },
      { status: res.status }
    );
  }

  const restoredAdmin = Boolean(backupAdminToken);
  let restoredUser = null;

  if (backupAdminToken) {
    const meRes = await laravelServerFetch('/auth/me', { token: backupAdminToken });
    if (meRes.ok && meRes.data?.user) {
      restoredUser = meRes.data.user;
    }
  }

  const response = NextResponse.json({
    message: 'Impersonation session stopped.',
    restoredAdmin: Boolean(restoredUser),
    user: restoredUser,
  });

  const clearOpts = getClearCookieOptions();
  response.cookies.set(DASHBOARD_IMPERSONATING_COOKIE, '', clearOpts);
  response.cookies.set(DASHBOARD_ADMIN_BACKUP_COOKIE, '', clearOpts);

  if (restoredAdmin && restoredUser && backupAdminToken) {
    response.cookies.set(
      DASHBOARD_TOKEN_COOKIE,
      backupAdminToken,
      getAuthCookieOptions()
    );
  } else {
    response.cookies.set(DASHBOARD_TOKEN_COOKIE, '', clearOpts);
  }

  return response;
}
