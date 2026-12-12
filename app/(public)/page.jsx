import { cookies } from 'next/headers';
import HeroSection from '@/features/hero/components/HeroSection';
import { fetchHeroDataFromApi } from '@/features/hero/services/hero.service';
import ServicesSection from '@/features/services/components/ServicesSection';
import { fetchServicesDataFromApi } from '@/features/services/services/services.service';
import NewsSection from '@/features/news/components/NewsSection';
import AboutSection from '@/features/about/components/AboutSection';
import StatsSection from '@/features/stats/components/StatsSection';
import PortfolioSection from '@/features/portfolio/components/PortfolioSection';

export const instant = false;

export default async function HomePage() {
  const cookieStore = await cookies();
  const initialLang =
    cookieStore.get('portfolio_lang')?.value === 'ar' ? 'ar' : 'en';

  const [heroData, servicesData] = await Promise.all([
    fetchHeroDataFromApi(initialLang),
    fetchServicesDataFromApi(initialLang),
  ]);

  return (
    <main className="min-h-screen bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <HeroSection initialData={heroData} initialLang={initialLang} />
      <div className="relative">
        {/* Fixed top-half viewport grid scoped to these sections */}
        <div
          dir="ltr"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-11 [mask-image:linear-gradient(to_bottom,black_0%,black_32%,transparent_55%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_32%,transparent_55%)]"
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

        <div className="relative z-10">
          <StatsSection />
          <PortfolioSection />
          <ServicesSection initialData={servicesData} initialLang={initialLang} />
          <NewsSection />
          <AboutSection />
        </div>
      </div>

    </main>
  );
}