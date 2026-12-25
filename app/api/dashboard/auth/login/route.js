import { NextResponse } from 'next/server';
import {
  DASHBOARD_ADMIN_BACKUP_COOKIE,
  DASHBOARD_IMPERSONATING_COOKIE,
  DASHBOARD_TOKEN_COOKIE,
  getAuthCookieOptions,
  getClearCookieOptions,
} from '@/lib/dashboard-api/config';
import { laravelServerFetch } from '@/lib/dashboard-api/server';

export async function POST(request) {
  const body = await request.json().catch(() => null);

  if (!body || !body.email || !body.password) {
    return NextResponse.json(
      {
        message: 'Email and password are required.',
        errors: {
          email: !body?.email ? ['The email field is required.'] : [],
          password: !body?.password ? ['The password field is required.'] : [],
        },
      },
      { status: 422 }
    );
  }

  const res = await laravelServerFetch('/auth/login', {
    method: 'POST',
    token: null,
    body: {
      email: body.email,
      password: body.password,
    },
  });

  if (!res.ok || !res.data?.token) {
    return NextResponse.json(
      res.data || { message: 'Authentication failed.' },
      { status: res.status || 401 }
    );
  }

  const response = NextResponse.json({
    user: res.data.user,
    isImpersonating: false,
  });

  response.cookies.set(
    DASHBOARD_TOKEN_COOKIE,
    res.data.token,
    getAuthCookieOptions()
  );
  response.cookies.set(DASHBOARD_ADMIN_BACKUP_COOKIE, '', getClearCookieOptions());
  response.cookies.set(DASHBOARD_IMPERSONATING_COOKIE, '', getClearCookieOptions());

  return response;
}
