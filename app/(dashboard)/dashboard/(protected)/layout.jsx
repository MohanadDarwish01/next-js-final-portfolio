import DashboardShell from '@/components/dashboard/DashboardShell';
import { requireAuthenticatedSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function ProtectedDashboardLayout({ children }) {
  const { user, isImpersonating } = await requireAuthenticatedSession();

  return (
    <DashboardShell user={user} isImpersonating={isImpersonating}>
      {children}
    </DashboardShell>
  );
}
