'use client';

import { ContactInfoColumn } from './ContactInfoColumn';
import { ContactFormCard } from './ContactFormCard';
import { contactMock } from '../mocks/contact.mock';

export function HomeContactSection({ data = null, isRtl = false }) {
    const content = data ?? (isRtl ? contactMock.ar : contactMock.en);

    return (
        <section
            id="contact"
            dir={isRtl ? 'rtl' : 'ltr'}
            className="relative overflow-hidden bg-[#0b0d0a] py-20 sm:py-28"
        >
            {/* Background Grid Pattern */}
            <div
                dir="ltr"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]"
            >
                <div
                    className="h-full w-full"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, rgba(169, 245, 66, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(169, 245, 66, 0.045) 1px, transparent 1px)',
                        backgroundSize: '64px 64px',
                    }}
                />
            </div>



            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Main Glass Shell */}
                <div className="relative overflow-hidden ">
                    {/* Crisp Top Lime Accent Beam */}
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-12 top-0 z-20  "
                    />

                    <div className="grid grid-cols-1 divide-y divide-white/0 lg:grid-cols-12 lg:divide-x lg:divide-y-0 lg:rtl:divide-x-reverse">
                        {/* Left Column: Direct Channels */}
                        <ContactInfoColumn data={content} isRtl={isRtl} />

                        {/* Right Column: Project Brief Form */}
                        <ContactFormCard data={content} isRtl={isRtl} />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default HomeContactSection;
