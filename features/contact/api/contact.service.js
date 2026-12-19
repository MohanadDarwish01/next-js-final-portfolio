import { contactMock } from '../mocks/contact.mock';

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false';

export async function getContactContent(locale = 'en') {
    if (USE_MOCKS) {
        return contactMock[locale] ?? contactMock.en;
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/contact`, {
        headers: { 'Accept-Language': locale },
        next: { revalidate: 3600 },
    });

    if (!res.ok) throw new Error('Failed to fetch contact content');
    return res.json();
}

export async function submitContactInquiry(payload) {
    if (USE_MOCKS) {
        await new Promise((resolve) => setTimeout(resolve, 900));
        return { ok: true, id: `mock-${Date.now()}` };
    }

    const body = new FormData();
    Object.entries(payload).forEach(([key, val]) => {
        if (val !== null && val !== undefined) {
            body.append(key, val);
        }
    });

    const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/contact/inquiries`,
        {
            method: 'POST',
            body, // Browser sets the multipart boundary automatically
        }
    );

    if (!res.ok) throw new Error('Failed to submit inquiry');
    return res.json();
}
