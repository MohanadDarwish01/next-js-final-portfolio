import SuperAdminOverviewClient from '@/components/dashboard/SuperAdminOverviewClient';
import { requireSuperAdminSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function SuperAdminDashboardPage() {
  await requireSuperAdminSession();

  return <SuperAdminOverviewClient />;
}
