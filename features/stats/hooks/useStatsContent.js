'use client';

import { useTranslation } from 'react-i18next';
import { STATS_DATA } from '../data/stats.data';

export function useStatsContent(initialData = null, initialLang = null) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';

  const content =
    initialData && initialLang === lang
      ? initialData
      : STATS_DATA[lang] || STATS_DATA.en;

  return { lang, content };
}