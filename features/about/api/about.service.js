import { aboutMock } from '../mocks/about.mock';

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false';

export async function getAboutContent(locale = 'en') {
    if (USE_MOCKS) {
        return aboutMock[locale] ?? aboutMock.en;
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/about`, {
        headers: { 'Accept-Language': locale },
        next: { revalidate: 3600 },
    });

    if (!res.ok) {
        throw new Error('Failed to fetch about content');
    }

    return res.json();
}
