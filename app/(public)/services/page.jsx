import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { LANG_COOKIE_KEY } from '@/lib/i18n';
import { getServicesContent } from '@/features/services/services/services.service';
import ServicesPage from '@/features/services/components/ServicesPage';

async function ServicesContentLoader() {
    const cookieStore = await cookies();
    const lang = cookieStore.get(LANG_COOKIE_KEY)?.value === 'ar' ? 'ar' : 'en';
    const servicesData = await getServicesContent(lang);

    return <ServicesPage data={servicesData} isRtl={lang === 'ar'} />;
}

export default function ServicesRoute() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#0a0c0a] pt-24 text-center text-sm text-zinc-500">
                    Loading services...
                </div>
            }
        >
            <ServicesContentLoader />
        </Suspense>
    );
}
