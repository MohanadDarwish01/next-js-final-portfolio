import { reviewsMock } from '../mocks/reviews.mock';

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false';

export async function getReviewsContent(locale = 'en') {
    if (USE_MOCKS) {
        return reviewsMock[locale] ?? reviewsMock.en;
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reviews`, {
        headers: { 'Accept-Language': locale },
        next: { revalidate: 3600 },
    });

    if (!res.ok) throw new Error('Failed to fetch reviews content');
    return res.json();
}
