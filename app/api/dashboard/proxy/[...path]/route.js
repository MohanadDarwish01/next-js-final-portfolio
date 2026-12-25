import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  DASHBOARD_ADMIN_BACKUP_COOKIE,
  DASHBOARD_IMPERSONATING_COOKIE,
  DASHBOARD_TOKEN_COOKIE,
  getAuthCookieOptions,
  LARAVEL_API_BASE_URL,
} from '@/lib/dashboard-api/config';

const ALLOWED_PREFIXES = ['admin/', 'super-admin/', 'auth/', 'events/'];

async function handleProxy(request, context) {
  const { path = [] } = await context.params;
  const joinedPath = Array.isArray(path) ? path.join('/') : String(path || '');

  const isAllowed = ALLOWED_PREFIXES.some((prefix) =>
    joinedPath.startsWith(prefix)
  );
  if (!isAllowed) {
    return NextResponse.json(
      { message: 'Proxy path is not permitted.', code: 'FORBIDDEN_PROXY_PATH' },
      { status: 403 }
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(DASHBOARD_TOKEN_COOKIE)?.value;

  if (!token) {
    return NextResponse.json({ message: 'Unauthenticated.' }, { status: 401 });
  }

  const search = request.nextUrl.search || '';
  const targetUrl = `${LARAVEL_API_BASE_URL.replace(/\/+$/, '')}/${joinedPath}${search}`;

  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
    'Accept-Language':
      request.headers.get('accept-language') ||
      cookieStore.get('portfolio_lang')?.value ||
      'en',
  };

  const tenantHeader = request.headers.get('x-tenant');
  if (tenantHeader) {
    headers['X-Tenant'] = tenantHeader;
  }

  const init = {
    method: request.method,
    headers,
    cache: 'no-store',
  };

  if (!['GET', 'HEAD'].includes(request.method)) {
    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      init.body = await request.formData();
    } else if (contentType.includes('application/json')) {
      headers['Content-Type'] = 'application/json';
      init.body = await request.text();
    }
  }

  try {
    const upstream = await fetch(targetUrl, init);
    const contentType = upstream.headers.get('content-type') || '';

    // Stream binary downloads (e.g., private inquiry attachments)
    if (!contentType.includes('application/json')) {
      const buffer = await upstream.arrayBuffer();
      return new NextResponse(buffer, {
        status: upstream.status,
        headers: {
          'Content-Type': contentType || 'application/octet-stream',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'private, no-store, max-age=0',
          ...(upstream.headers.get('content-disposition')
            ? { 'Content-Disposition': upstream.headers.get('content-disposition') }
            : {}),
        },
      });
    }

    const payload = await upstream.json().catch(() => null);
    const response = NextResponse.json(payload, { status: upstream.status });

    // If super_admin started impersonation, swap cookie & back up super_admin token
    if (
      request.method === 'POST' &&
      /^super-admin\/tenants\/\d+\/impersonate$/.test(joinedPath) &&
      upstream.ok &&
      payload?.token
    ) {
      response.cookies.set(
        DASHBOARD_ADMIN_BACKUP_COOKIE,
        token,
        getAuthCookieOptions()
      );
      response.cookies.set(
        DASHBOARD_TOKEN_COOKIE,
        payload.token,
        getAuthCookieOptions(60 * 30)
      );
      response.cookies.set(
        DASHBOARD_IMPERSONATING_COOKIE,
        '1',
        getAuthCookieOptions(60 * 30)
      );
    }

    return response;
  } catch {
    return NextResponse.json(
      {
        message: 'Unable to reach the Portfolio API backend.',
        code: 'BACKEND_UNREACHABLE',
      },
      { status: 503 }
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
