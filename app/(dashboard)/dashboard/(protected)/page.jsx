import OverviewClient from '@/components/dashboard/OverviewClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function DashboardOverviewPage() {
  await requireTenantSession();

  return <OverviewClient />;
}
