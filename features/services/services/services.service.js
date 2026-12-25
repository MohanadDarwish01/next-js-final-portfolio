import { servicesMock } from './services.mock';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false' || !API_BASE;

async function apiFetch(path, { lang = 'en', revalidate = 60, tags = [] } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'Accept-Language': lang,
    },
    next: { revalidate, tags },
  });

  if (!res.ok) {
    throw new Error(`API Error ${res.status}: ${path}`);
  }
  return res.json();
}

export async function getServicesContent(lang = 'en') {
  const safeLang = lang === 'ar' ? 'ar' : 'en';
  const fallback = servicesMock[safeLang] || servicesMock.en;

  if (USE_MOCKS) return fallback;

  try {
    const json = await apiFetch(`/api/v1/services?lang=${safeLang}`, {
      lang: safeLang,
      tags: ['services'],
    });
    const payload = json?.data ?? json;

    return {
      ...fallback,
      ...payload,
      categories:
        Array.isArray(payload?.categories) && payload.categories.length > 0
          ? payload.categories
          : fallback.categories,
      kpis:
        Array.isArray(payload?.kpis) && payload.kpis.length > 0
          ? payload.kpis
          : fallback.kpis,
      items:
        Array.isArray(payload?.items) && payload.items.length > 0
          ? payload.items
          : fallback.items,
    };
  } catch (err) {
    console.warn('[services.service] Falling back to mock data:', err.message);
    return fallback;
  }
}

export default getServicesContent;
