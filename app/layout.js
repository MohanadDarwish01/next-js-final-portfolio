import { cookies } from 'next/headers';
import { Outfit, Beiruti } from 'next/font/google';
import AppProviders from '@/components/providers/AppProviders';
import './styles/globals.css';

export const instant = false;

const fontEn = Outfit({
  subsets: ['latin'],
  variable: '--font-en',
  display: 'swap',
});

const fontAr = Beiruti({
  subsets: ['arabic', 'latin'],
  variable: '--font-ar',
  display: 'swap',
});

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const savedLang = cookieStore.get('portfolio_lang')?.value;
  const initialLang = savedLang === 'ar' ? 'ar' : 'en';
  const initialDir = initialLang === 'ar' ? 'rtl' : 'ltr';

  return (
    <html
      lang={initialLang}
      dir={initialDir}
      suppressHydrationWarning
      className={`${fontEn.variable} ${fontAr.variable} dark`}
    >
      <body className="bg-[var(--color-bg-page)] text-[var(--color-text-primary)] antialiased">
        <AppProviders initialLang={initialLang}>{children}</AppProviders>
      </body>
    </html>
  );
}