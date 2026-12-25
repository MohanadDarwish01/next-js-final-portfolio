import ProjectEditorClient from '@/components/dashboard/ProjectEditorClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function DashboardNewProjectPage() {
  await requireTenantSession();

  return <ProjectEditorClient projectId="new" />;
}
