'use client';

import { useTranslation } from 'react-i18next';
import { PORTFOLIO_DATA } from '../data/portfolio.data';

export function usePortfolioContent(
  initialData = null,
  initialLang = null,
  { featuredOnly = true } = {}
) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';
  const isRtl = lang === 'ar';

  const base =
    initialData && initialLang === lang
      ? initialData
      : PORTFOLIO_DATA[lang] || PORTFOLIO_DATA.en;

  const items = featuredOnly
    ? base.items.filter((item) => item.featured)
    : base.items;

  return {
    lang,
    isRtl,
    content: {
      ...base,
      items,
      totalCount: base.items.length,
    },
  };
}