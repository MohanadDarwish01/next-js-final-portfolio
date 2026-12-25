import { redirect } from 'next/navigation';
import LoginForm from '@/components/dashboard/LoginForm';
import { getServerDashboardSession } from '@/lib/dashboard-api/server';

export const instant = false;

export default async function DashboardLoginPage() {
  const { user } = await getServerDashboardSession();

  if (user) {
    redirect(
      user.role === 'super_admin' ? '/dashboard/super-admin' : '/dashboard'
    );
  }

  return <LoginForm />;
}
