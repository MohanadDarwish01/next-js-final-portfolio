import BuilderWorkspace from '@/features/builder/components/BuilderWorkspace';
import { getProjectById } from '@/features/projects/services/projects.service';

export default async function EditProjectBuilderPage({ params }) {
  const { id } = await params;
  const project = await getProjectById(id);

  return <BuilderWorkspace projectId={id} initialProject={project} />;
}
