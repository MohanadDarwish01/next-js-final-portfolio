import '@/components/dashboard/dashboard.css';
import DashboardProviders from '@/components/dashboard/DashboardProviders';

export const metadata = {
  title: 'Studio CMS Dashboard',
  robots: { index: false, follow: false },
};

export default function DashboardRootLayout({ children }) {
  return (
    <div data-dashboard-theme="studio" className="min-h-screen antialiased">
      <DashboardProviders>{children}</DashboardProviders>
    </div>
  );
}
