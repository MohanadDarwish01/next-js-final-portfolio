import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  DASHBOARD_TOKEN_COOKIE,
  LARAVEL_API_BASE_URL,
} from '@/lib/dashboard-api/config';
import {
  buildTrustedLaravelMediaUrl,
  validateDashboardMediaProxySegments,
} from '@/lib/dashboard/media/dashboardMediaUrl';

function isSafeImageContentType(contentType) {
  if (typeof contentType !== 'string') return false;
  const normalized = contentType.split(';')[0].trim().toLowerCase();
  if (!normalized.startsWith('image/')) return false;
  if (normalized === 'image/svg+xml') return false;
  return true;
}

async function handleMediaProxy(request, context) {
  const cookieStore = await cookies();
  const token = cookieStore.get(DASHBOARD_TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ message: 'Unauthenticated.' }, { status: 401 });
  }

  const { path = [] } = await context.params;
  const segments = Array.isArray(path) ? path : [String(path || '')];
  const validation = validateDashboardMediaProxySegments(segments);
  if (!validation.valid) {
    return NextResponse.json(
      { message: 'Media path is not permitted.', code: 'FORBIDDEN_MEDIA_PATH' },
      { status: 403 }
    );
  }

  const targetUrl = buildTrustedLaravelMediaUrl(segments, LARAVEL_API_BASE_URL);
  if (!targetUrl) {
    return NextResponse.json(
      { message: 'Invalid backend media configuration.', code: 'INVALID_MEDIA_ORIGIN' },
      { status: 500 }
    );
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method === 'HEAD' ? 'HEAD' : 'GET',
      redirect: 'manual',
      cache: 'no-store',
    });

    if (upstream.status >= 300 && upstream.status < 400) {
      return NextResponse.json(
        { message: 'Upstream media redirects are not allowed.', code: 'UPSTREAM_REDIRECT_BLOCKED' },
        { status: 502 }
      );
    }

    if (!upstream.ok) {
      return NextResponse.json(
        { message: 'Media asset unavailable.', code: 'MEDIA_NOT_FOUND' },
        { status: upstream.status === 404 ? 404 : 502 }
      );
    }

    const contentType = upstream.headers.get('content-type') || '';
    if (!isSafeImageContentType(contentType)) {
      return NextResponse.json(
        { message: 'Unsupported media content type.', code: 'UNSUPPORTED_MEDIA_TYPE' },
        { status: 415 }
      );
    }

    const headers = {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, max-age=300',
    };
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) {
      headers['Content-Length'] = contentLength;
    }

    return new NextResponse(request.method === 'HEAD' ? null : upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return NextResponse.json(
      { message: 'Unable to reach media backend.', code: 'BACKEND_UNREACHABLE' },
      { status: 503 }
    );
  }
}

export const GET = handleMediaProxy;
export const HEAD = handleMediaProxy;
