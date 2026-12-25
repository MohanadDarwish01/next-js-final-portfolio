import { redirect } from 'next/navigation';
import { getServerDashboardSession } from './server';

export async function requireAuthenticatedSession() {
  const session = await getServerDashboardSession();
  if (!session.user) {
    redirect('/dashboard/login');
  }
  return session;
}

export async function requireTenantSession() {
  const session = await requireAuthenticatedSession();
  if (session.user.role === 'super_admin') {
    redirect('/dashboard/super-admin');
  }
  return session;
}

export async function requireSuperAdminSession() {
  const session = await requireAuthenticatedSession();
  if (session.user.role !== 'super_admin') {
    redirect('/dashboard');
  }
  return session;
}
