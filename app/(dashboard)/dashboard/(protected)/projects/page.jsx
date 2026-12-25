import ProjectsManagerClient from '@/components/dashboard/ProjectsManagerClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function DashboardProjectsPage() {
  await requireTenantSession();

  return <ProjectsManagerClient />;
}
