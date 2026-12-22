import { cookies } from 'next/headers';
import ProjectDetails from '@/features/portfolio/components/detail/ProjectDetails';
import { getProjectBySlug } from '@/features/portfolio/lib/portfolio.adapter';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const resolved = getProjectBySlug(slug, 'en');

  if (!resolved) {
    return {
      title: 'Project Not Found | Portfolio',
    };
  }

  return {
    title: `${resolved.project.title} | Portfolio`,
    description: resolved.project.description,
  };
}

export default async function ProjectDetailPage({ params }) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const initialLang =
    cookieStore.get('portfolio_lang')?.value === 'ar' ? 'ar' : 'en';

  return <ProjectDetails slug={slug} initialLang={initialLang} />;
}
