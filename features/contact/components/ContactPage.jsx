'use client';

import { useContactContent } from '../hooks/useContactContent';
import { contactMock } from '../mocks/contact.mock';
import { ContactInfoColumn } from './ContactInfoColumn';
import { ContactFormCard } from './ContactFormCard';
import { CairoLiveClock } from './CairoLiveClock';
import GlowDivider from '@/components/ui/GlowDivider';

export function ContactPage({ initialData = null, initialLang = 'en' }) {
    const content = useContactContent(initialLang, initialData);
    const locale = content?.locale || initialLang;
    const data =
        content?.data ?? initialData ?? contactMock[locale] ?? contactMock.en;
    const isRtl = locale === 'ar';

    return (
        <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="relative min-h-screen overflow-hidden bg-[#0b0d0a] text-white pt-12 md:pt-20"
        >
            {/* Background grid overlay */}
            <div
                dir="ltr"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_80%)]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, rgba(182, 240, 74, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(182, 240, 74, 0.05) 1px, transparent 1px)',
                        backgroundSize: '64px 64px',
                    }}
                />
            </div>

            {/* Main Content */}
            <div className="relative z-10 mx-auto max-w-7xl">
                <CairoLiveClock clock={data.clock} />

                <GlowDivider intensity="sm" animated={false} className="my-6 px-20" />
                <section className="grid grid-cols-1 lg:grid-cols-12">
                    <ContactInfoColumn data={data} isRtl={isRtl} />
                    <ContactFormCard data={data} isRtl={isRtl} />
                </section>


            </div>
        </div>
    );
}

export default ContactPage;
