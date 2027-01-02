import { Tajawal } from 'next/font/google';
import '../styles/dashboard.css';
import DashboardProviders from '@/components/dashboard/DashboardProviders';

const dashboardFont = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '700'],
  variable: '--font-studio',
  display: 'swap',
});

export const metadata = {
  title: 'Studio CMS Dashboard',
  robots: { index: false, follow: false },
};

export default function DashboardRootLayout({ children }) {
  return (
    <div
      data-dashboard-theme="studio"
      className={`${dashboardFont.variable} font-studio min-h-dvh antialiased`}
      style={{ fontFamily: 'var(--font-studio), system-ui, sans-serif' }}
    >
      <DashboardProviders fontClass={dashboardFont.variable}>
        {children}
      </DashboardProviders>
    </div>
  );
}
