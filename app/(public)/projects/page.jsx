import { Suspense } from 'react';
import { cookies } from 'next/headers';
import ProjectArchive from '@/features/portfolio/components/archive/ProjectArchive';

export const metadata = {
  title: 'Projects Archive | Portfolio',
  description:
    'Explore the complete portfolio archive across case studies, photoshoots, social media campaigns, branding, and web & motion projects.',
};

export default async function ProjectsPage() {
  const cookieStore = await cookies();
  const initialLang =
    cookieStore.get('portfolio_lang')?.value === 'ar' ? 'ar' : 'en';

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0a0c0a] pt-32 text-center text-sm text-zinc-500">
          Loading...
        </div>
      }
    >
      <ProjectArchive initialLang={initialLang} />
    </Suspense>
  );
}
