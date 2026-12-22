import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import {
  getAdjacentProjects,
  getProjectBySlug,
} from '@/features/projects/services/projects.service';
import ProjectDetailsClient from '@/features/projects-archive/components/ProjectDetailsClient';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug, { includeDraft: false });

  if (!project) {
    return { title: 'Project Not Found' };
  }

  const rev = project.publishedRevision || project.draftRevision;
  const title = rev?.title?.en || 'Project Case Study';
  const description = rev?.summary?.en || '';

  return {
    title: `${title} | Portfolio`,
    description,
    openGraph: {
      title,
      description,
      images: project.coverImage ? [{ url: project.coverImage }] : [],
    },
  };
}

export default async function ProjectDetailsPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const isPreview = resolvedSearch?.preview === 'draft';

  const cookieStore = await cookies();
  const initialLang = cookieStore.get('portfolio_lang')?.value === 'ar' ? 'ar' : 'en';

  const project = await getProjectBySlug(slug, { includeDraft: isPreview });
  if (!project) {
    notFound();
  }

  const adjacent = await getAdjacentProjects(slug, 3);

  return (
    <ProjectDetailsClient
      project={project}
      adjacent={adjacent}
      initialLang={initialLang}
      isPreview={isPreview}
    />
  );
}
