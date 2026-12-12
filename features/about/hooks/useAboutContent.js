'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ABOUT_DATA } from '../data/about.data';

export function useAboutContent(initialData = null, initialLang = null) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';
  const isRtl = lang === 'ar';

  const localized =
    initialData && initialLang === lang
      ? initialData
      : ABOUT_DATA[lang] || ABOUT_DATA.en;

  const [activeIndex, setActiveIndex] = useState(0);

  const chapters = localized.chapters || [];
  const safeIndex =
    chapters.length > 0 ? Math.min(activeIndex, chapters.length - 1) : 0;
  const activeChapter = chapters[safeIndex] || null;

  return {
    lang,
    isRtl,
    content: localized,
    portrait: {
      src: ABOUT_DATA.portrait.src,
      alt: ABOUT_DATA.portrait.alt[lang] || ABOUT_DATA.portrait.alt.en,
    },
    cv: ABOUT_DATA.cv,
    chapters,
    activeIndex: safeIndex,
    activeChapter,
    setActiveIndex,
  };
}