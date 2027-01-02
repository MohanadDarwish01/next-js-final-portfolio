import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTrustedLaravelMediaUrl,
  resolveDashboardMediaUrl,
  validateDashboardMediaProxySegments,
} from '../dashboardMediaUrl.js';

test('resolveDashboardMediaUrl rewrites local Laravel storage URLs to same-origin proxy', () => {
  assert.equal(
    resolveDashboardMediaUrl('http://localhost:8000/storage/59/Screenshot-2026-12-25-013311.png'),
    '/api/dashboard/media/59/Screenshot-2026-12-25-013311.png',
  );
  assert.equal(
    resolveDashboardMediaUrl('http://127.0.0.1:8000/storage/12/my%20photo.webp'),
    '/api/dashboard/media/12/my%20photo.webp',
  );
  assert.equal(
    resolveDashboardMediaUrl('/storage/59/image.jpg'),
    '/api/dashboard/media/59/image.jpg',
  );
  assert.equal(
    resolveDashboardMediaUrl(
      'https://cms.example.com/storage/5/hero.png',
      'https://cms.example.com/api/v1',
    ),
    '/api/dashboard/media/5/hero.png',
  );
});

test('resolveDashboardMediaUrl preserves blob previews, already-proxied URLs, and external URLs', () => {
  assert.equal(
    resolveDashboardMediaUrl('blob:http://192.168.1.7:3000/abc-123'),
    'blob:http://192.168.1.7:3000/abc-123',
  );
  assert.equal(
    resolveDashboardMediaUrl('/api/dashboard/media/59/example.png'),
    '/api/dashboard/media/59/example.png',
  );
  assert.equal(
    resolveDashboardMediaUrl('https://cdn.example.com/assets/cover.jpg'),
    'https://cdn.example.com/assets/cover.jpg',
  );
});

test('resolveDashboardMediaUrl rejects null, malformed, unsafe schemes, and traversal', () => {
  assert.equal(resolveDashboardMediaUrl(null), null);
  assert.equal(resolveDashboardMediaUrl('   '), null);
  assert.equal(resolveDashboardMediaUrl('javascript:alert(1)'), null);
  assert.equal(resolveDashboardMediaUrl('data:image/png;base64,abc'), null);
  assert.equal(resolveDashboardMediaUrl('http://localhost:8000/storage/../.env'), null);
  assert.equal(resolveDashboardMediaUrl('http://localhost:8000/storage/59/evil.svg'), null);
});

test('validateDashboardMediaProxySegments and buildTrustedLaravelMediaUrl enforce strict security', () => {
  assert.deepEqual(validateDashboardMediaProxySegments(['59', 'Screenshot%201.png']), {
    valid: true,
    encodedPath: '59/Screenshot%201.png',
  });
  assert.equal(
    buildTrustedLaravelMediaUrl(['59', 'photo.webp'], 'http://127.0.0.1:8000/api/v1'),
    'http://127.0.0.1:8000/storage/59/photo.webp',
  );

  // Reject traversal, encoded traversal, backslashes, null bytes, and non-image / SVG extensions
  assert.equal(validateDashboardMediaProxySegments([]).valid, false);
  assert.equal(validateDashboardMediaProxySegments(['..', 'secret.png']).valid, false);
  assert.equal(validateDashboardMediaProxySegments(['%2e%2e', 'secret.png']).valid, false);
  assert.equal(validateDashboardMediaProxySegments(['59\\evil.png']).valid, false);
  assert.equal(validateDashboardMediaProxySegments(['59', 'a\0.png']).valid, false);
  assert.equal(validateDashboardMediaProxySegments(['59', 'icon.svg']).valid, false);
  assert.equal(validateDashboardMediaProxySegments(['59', 'shell.php']).valid, false);
  assert.equal(validateDashboardMediaProxySegments(['59', 'noext']).valid, false);
  assert.equal(buildTrustedLaravelMediaUrl(['..', 'a.png'], 'http://127.0.0.1:8000/api/v1'), null);
});
