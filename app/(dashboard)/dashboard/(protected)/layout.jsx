import { connection } from 'next/server';
import DashboardShell from '@/components/dashboard/DashboardShell';
import { requireAuthenticatedSession } from '@/lib/dashboard-api/guards';

export const instant = false;

export default async function ProtectedDashboardLayout({ children }) {
  await connection();
  const { user, isImpersonating } = await requireAuthenticatedSession();

  return (
    <DashboardShell user={user} isImpersonating={isImpersonating}>
      {children}
    </DashboardShell>
  );
}
