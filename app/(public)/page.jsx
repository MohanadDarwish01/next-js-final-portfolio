import { cookies } from 'next/headers';
import { LANG_COOKIE_KEY } from '@/lib/i18n';
import HeroSection from '@/features/hero/components/HeroSection';
import { fetchHeroDataFromApi } from '@/features/hero/services/hero.service';
import ServicesSection from '@/features/services/components/ServicesSection';
import { getServicesContent } from '@/features/services/services/services.service';
import { getStatsContent } from '@/features/stats/api/stats.service';
import NewsSection from '@/features/news/components/NewsSection';
import { StatsSection } from '@/features/stats/components/StatsSection';
import ReviewsSection from '@/features/reviews/components/ReviewsSection';
import HomeContactSection from '@/features/contact/components/HomeContactSection';
import { getContactContent } from '@/features/contact/api/contact.service';
import { getProjectsContent } from '@/features/projects/api/projects.service';
import HomeProjectsSection from '@/features/projects/components/HomeProjectsSection';

export const instant = false;

export default async function HomePage() {
  const cookieStore = await cookies();
  const initialLang =
    cookieStore.get(LANG_COOKIE_KEY)?.value === 'ar' ? 'ar' : 'en';

  const [heroData, servicesData, statsData, contactData, projectsData] =
    await Promise.all([
      fetchHeroDataFromApi(initialLang),
      getServicesContent(initialLang),
      getStatsContent(initialLang),
      getContactContent(initialLang),
      getProjectsContent(initialLang),
    ]);

  return (
    <main className="min-h-screen bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <HeroSection initialData={heroData} initialLang={initialLang} />

      <div className="relative">
        {/* Scoped top-half grid overlay */}
        <div
          dir="ltr"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[11] [mask-image:linear-gradient(to_bottom,black_0%,black_32%,transparent_55%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_32%,transparent_55%)]"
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
          <StatsSection initialData={statsData} initialLang={initialLang} />
          <HomeProjectsSection data={projectsData} isRtl={initialLang === 'ar'} />
          <ServicesSection initialData={servicesData} initialLang={initialLang} />
          <NewsSection />
          <ReviewsSection isRtl={initialLang === 'ar'} />
          <HomeContactSection data={contactData} isRtl={initialLang === 'ar'} />
        </div>
      </div>
    </main>
  );
}
