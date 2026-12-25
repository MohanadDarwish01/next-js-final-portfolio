import InquiriesHubClient from '@/components/dashboard/InquiriesHubClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function DashboardInquiriesPage() {
  await requireTenantSession();

  return <InquiriesHubClient />;
}
