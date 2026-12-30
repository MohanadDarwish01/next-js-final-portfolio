import { Suspense } from 'react';
import ProjectsManagerClient from '@/components/dashboard/ProjectsManagerClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

function ProjectsRouteFallback() {
  return (
    <div className="space-y-4">
      <div className="studio-skeleton h-11 w-full rounded-xl" />
      <div className="studio-skeleton h-72 w-full rounded-2xl" />
    </div>
  );
}

export default async function DashboardProjectsPage() {
  await requireTenantSession();

  return (
    <Suspense fallback={<ProjectsRouteFallback />}>
      <ProjectsManagerClient />
    </Suspense>
  );
}
