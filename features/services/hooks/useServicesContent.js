'use client';

import { useTranslation } from 'react-i18next';
import { SERVICES_DATA } from '../data/services.data';

export function useServicesContent(initialData = null, initialLang = null) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';
  const isRtl = lang === 'ar';

  const content =
    initialData && initialLang === lang
      ? initialData
      : SERVICES_DATA[lang] || SERVICES_DATA.en;

  return { lang, isRtl, content };
}