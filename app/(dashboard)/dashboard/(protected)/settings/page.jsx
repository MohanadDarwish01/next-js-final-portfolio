import SettingsGlobalsClient from '@/components/dashboard/SettingsGlobalsClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function DashboardSettingsPage() {
  await requireTenantSession();

  return <SettingsGlobalsClient />;
}
