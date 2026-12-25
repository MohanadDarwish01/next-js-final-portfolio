import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  DASHBOARD_IMPERSONATING_COOKIE,
  DASHBOARD_TOKEN_COOKIE,
  getClearCookieOptions,
} from '@/lib/dashboard-api/config';
import { laravelServerFetch } from '@/lib/dashboard-api/server';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(DASHBOARD_TOKEN_COOKIE)?.value;
  const isImpersonating =
    cookieStore.get(DASHBOARD_IMPERSONATING_COOKIE)?.value === '1';

  if (!token) {
    return NextResponse.json({ message: 'Unauthenticated.' }, { status: 401 });
  }

  const res = await laravelServerFetch('/auth/me', { token });

  if (!res.ok) {
    const response = NextResponse.json(
      res.data || { message: 'Unauthenticated.' },
      { status: res.status || 401 }
    );
    if (res.status === 401) {
      response.cookies.set(DASHBOARD_TOKEN_COOKIE, '', getClearCookieOptions());
    }
    return response;
  }

  return NextResponse.json({
    user: res.data.user,
    isImpersonating,
  });
}
