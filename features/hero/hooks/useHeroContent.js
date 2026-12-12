'use client';

import { getLocalHeroData, mapHeroToViewModel } from '@/features/hero/services/hero.service';
import { useTranslation } from 'react-i18next';

export function useHeroContent(apiData = null, initialLang = null) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage || i18n.language || 'en';
  const normalizedLang = lang.startsWith('ar') ? 'ar' : 'en';

  const useServerData = apiData && (!initialLang || normalizedLang === initialLang);
  const rawData = useServerData ? apiData : getLocalHeroData(normalizedLang);
  const viewModel = mapHeroToViewModel(rawData, t('hero.scrollExplore'));

  return {
    lang: normalizedLang,
    ...viewModel,
  };
}