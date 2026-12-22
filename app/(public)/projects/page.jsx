import { cookies } from 'next/headers';
import { getCategories, getProjects } from '@/features/projects/services/projects.service';
import { adaptProjectsToCards } from '@/features/projects/adapters/portfolio.adapter';
import ProjectsArchiveClient from '@/features/projects-archive/components/ProjectsArchiveClient';

export const metadata = {
  title: 'Projects Archive | Portfolio',
  description:
    'Explore creative, UI/UX, branding, photography, and software engineering case studies.',
};

export default async function ProjectsArchivePage() {
  const cookieStore = await cookies();
  const initialLang = cookieStore.get('portfolio_lang')?.value === 'ar' ? 'ar' : 'en';

  const [{ items }, categories] = await Promise.all([
    getProjects({ status: 'published', sort: 'featured', limit: 100 }),
    getCategories(),
  ]);

  const initialProjects = adaptProjectsToCards(items, initialLang);

  return (
    <ProjectsArchiveClient
      initialProjects={initialProjects}
      initialCategories={categories}
      initialLang={initialLang}
    />
  );
}
