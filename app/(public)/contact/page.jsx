import { cookies } from 'next/headers';
import { getContactContent } from '@/features/contact/api/contact.service';
import ContactPage from '@/features/contact/components/ContactPage';

export default async function ContactRoute() {
    const cookieStore = await cookies();
    const initialLang =
        cookieStore.get('portfolio_lang')?.value === 'ar' ? 'ar' : 'en';

    const contactData = await getContactContent(initialLang);

    return <ContactPage initialData={contactData} initialLang={initialLang} />;
}
