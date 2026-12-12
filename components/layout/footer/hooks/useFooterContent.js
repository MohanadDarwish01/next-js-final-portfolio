'use client';

import { useTranslation } from 'react-i18next';
import { FOOTER_DATA } from '../data/footer.data';

export function useFooterContent(initialData = null, initialLang = null) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';
  const isRtl = lang === 'ar';

  const content =
    initialData && initialLang === lang
      ? initialData
      : FOOTER_DATA[lang] || FOOTER_DATA.en;

  return { lang, isRtl, content };
}