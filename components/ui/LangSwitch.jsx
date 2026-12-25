'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import ReactCountryFlag from 'react-country-flag';
import { LANG_COOKIE_KEY } from '@/lib/i18n';

export default function LangSwitch() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isArabic = currentLang.startsWith('ar');

  const toggleLanguage = async () => {
    const nextLang = isArabic ? 'en' : 'ar';

    document.cookie = `${LANG_COOKIE_KEY}=${nextLang}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = nextLang;
    document.documentElement.dir = nextLang === 'ar' ? 'rtl' : 'ltr';

    await i18n.changeLanguage(nextLang);
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label="Toggle language"
      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[var(--nav-control-border)] bg-[var(--nav-control-bg)] px-3 text-xs font-bold tracking-wider text-[var(--nav-control-text)] backdrop-blur-md transition-colors hover:border-[var(--nav-active-border)] hover:bg-[var(--nav-active-bg)] hover:text-[var(--nav-active-text)]"
    >
      <ReactCountryFlag
        countryCode={isArabic ? 'US' : 'EG'}
        svg
        style={{ width: '1.05rem', height: '1.05rem', borderRadius: '999px' }}
      />
      <span>{isArabic ? 'EN' : 'AR'}</span>
    </button>
  );
}
