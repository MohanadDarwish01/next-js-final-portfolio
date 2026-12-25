import ProjectEditorClient from '@/components/dashboard/ProjectEditorClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function DashboardProjectDetailPage({ params }) {
  await requireTenantSession();
  const { id } = await params;

  return <ProjectEditorClient projectId={id} />;
}
