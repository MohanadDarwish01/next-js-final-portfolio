import { cookies } from 'next/headers';
import { getAboutContent } from '@/features/about/api/about.service';
import AboutPage from '@/features/about/components/AboutPage';

export default async function AboutRoute() {
    const cookieStore = await cookies();
    const initialLang =
        cookieStore.get('portfolio_lang')?.value === 'ar' ? 'ar' : 'en';

    const aboutData = await getAboutContent(initialLang);

    return <AboutPage initialData={aboutData} initialLang={initialLang} />;
}
