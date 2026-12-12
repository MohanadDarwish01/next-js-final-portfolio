import { SERVICES_MOCK_BY_LANG } from './services.mock';

export function mapServicesToViewModel(raw) {
  return {
    eyebrow: raw.eyebrow,
    heading: raw.heading,
    headingAccent: raw.headingAccent,
    subtitle: raw.subtitle,
    ctaLabel: raw.ctaLabel,
    bottomBanner: raw.bottomBanner || null,
    items: Array.isArray(raw.items)
      ? raw.items.map((item) => ({
          id: item.id,
          number: item.number,
          icon: item.icon,
          badge: item.badge || null,
          featured: Boolean(item.featured),
          title: item.title,
          description: item.description,
          deliverables: Array.isArray(item.deliverables) ? item.deliverables : [],
          href: item.href || '#contact',
        }))
      : [],
  };
}

export function getLocalServicesData(lang) {
  const key = lang?.startsWith('ar') ? 'ar' : 'en';
  return SERVICES_MOCK_BY_LANG[key] || SERVICES_MOCK_BY_LANG.en;
}

export async function fetchServicesDataFromApi(lang) {
  const key = lang?.startsWith('ar') ? 'ar' : 'en';
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return getLocalServicesData(key);
  }

  try {
    const res = await fetch(`${baseUrl}/services?lang=${key}`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) return getLocalServicesData(key);
    return res.json();
  } catch {
    return getLocalServicesData(key);
  }
}