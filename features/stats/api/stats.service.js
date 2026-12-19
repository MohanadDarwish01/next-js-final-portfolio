import { statsMock } from '../mocks/stats.mock';

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false';

export async function getStatsContent(locale = 'ar') {
    if (USE_MOCKS) {
        return statsMock[locale] ?? statsMock.ar;
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/stats`, {
        headers: { 'Accept-Language': locale },
        next: { revalidate: 3600 },
    });

    if (!res.ok) {
        throw new Error('Failed to fetch stats content');
    }

    return res.json();
}
