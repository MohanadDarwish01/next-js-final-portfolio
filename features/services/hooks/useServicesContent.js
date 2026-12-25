'use client';

import { useTranslation } from 'react-i18next';
import { servicesMock } from '../services/services.mock';

export function useServicesContent(initialData = null, initialLang = null) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';
  const isRtl = lang === 'ar';

  const content =
    initialData && initialLang === lang
      ? initialData
      : servicesMock[lang] || servicesMock.en;

  return { lang, isRtl, content };
}

export default useServicesContent;
