'use client';

import { useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { createI18nInstance, DEFAULT_LANG, LANG_COOKIE_KEY } from '@/lib/i18n';

export default function AppProviders({
  children,
  initialLang = DEFAULT_LANG,
}) {
  const [i18nInstance] = useState(() => createI18nInstance(initialLang));

  useEffect(() => {
    const handleLanguageChanged = (lng) => {
      const normalized = lng?.startsWith('ar') ? 'ar' : 'en';
      document.documentElement.lang = normalized;
      document.documentElement.dir = normalized === 'ar' ? 'rtl' : 'ltr';
      document.cookie = `${LANG_COOKIE_KEY}=${normalized}; path=/; max-age=31536000; SameSite=Lax`;
    };

    i18nInstance.on('languageChanged', handleLanguageChanged);
    return () => {
      i18nInstance.off('languageChanged', handleLanguageChanged);
    };
  }, [i18nInstance]);

  return <I18nextProvider i18n={i18nInstance}>{children}</I18nextProvider>;
}