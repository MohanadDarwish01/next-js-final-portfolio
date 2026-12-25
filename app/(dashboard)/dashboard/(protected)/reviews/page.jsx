import ReviewsManagerClient from '@/components/dashboard/ReviewsManagerClient';
import { requireTenantSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function DashboardReviewsPage() {
  await requireTenantSession();

  return <ReviewsManagerClient />;
}
