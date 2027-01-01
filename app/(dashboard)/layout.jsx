import { Tajawal } from 'next/font/google';
import '../styles/dashboard.css';
import DashboardProviders from '@/components/dashboard/DashboardProviders';

const dashboardFont = Tajawal({
  subsets: ['arabic', 'latin'], // drop 'arabic' if it's a Latin-only font
  weight: ['400', '500', '700'], // use weights supported by that font
  variable: '--font-cairo',      // 2. keep this variable name unchanged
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
      className={`${dashboardFont.variable} font-cairo min-h-screen antialiased`}
      style={{ fontFamily: 'var(--font-cairo), system-ui, sans-serif' }}
    >
      <DashboardProviders fontClass={dashboardFont.variable}>
        {children}
      </DashboardProviders>
    </div>
  );
}
