import ServicesAboutClient from '@/components/dashboard/ServicesAboutClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function DashboardServicesAboutPage() {
  await requireTenantSession();

  return <ServicesAboutClient />;
}
