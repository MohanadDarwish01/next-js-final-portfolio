import { Suspense } from 'react';
import OverviewClient from '@/components/dashboard/OverviewClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

function OverviewRouteFallback() {
  return (
    <div className="space-y-4">
      <div className="studio-skeleton h-10 w-64 rounded-xl" />
      <div className="studio-skeleton h-64 w-full rounded-2xl" />
    </div>
  );
}

export default async function DashboardOverviewPage() {
  await requireTenantSession();

  return (
    <Suspense fallback={<OverviewRouteFallback />}>
      <OverviewClient />
    </Suspense>
  );
}
