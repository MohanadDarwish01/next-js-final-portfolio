import { Suspense } from 'react';
import { connection } from 'next/server';
import ProjectEditorClient from '@/components/dashboard/ProjectEditorClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

function ProjectEditorFallback() {
  return (
    <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-[#11130e]" />
  );
}

export default async function DashboardProjectDetailPage({ params }) {
  await connection();
  await requireTenantSession();
  const { id } = await params;

  return (
    <Suspense fallback={<ProjectEditorFallback />}>
      <ProjectEditorClient projectId={id} />
    </Suspense>
  );
}
