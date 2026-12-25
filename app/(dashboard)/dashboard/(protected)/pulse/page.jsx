import PulseManagerClient from '@/components/dashboard/PulseManagerClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function DashboardPulsePage() {
  await requireTenantSession();

  return <PulseManagerClient />;
}
