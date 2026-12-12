'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NEWS_DATA } from '../data/news.data';

export function useNewsDeck(initialData = null, initialLang = null) {
  const { i18n } = useTranslation();
  const rawLang = i18n.resolvedLanguage || i18n.language || initialLang || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';
  const isRtl = lang === 'ar';

  const content =
    initialData && initialLang === lang
      ? initialData
      : NEWS_DATA[lang] || NEWS_DATA.en;

  const [activeCategory, setActiveCategory] = useState('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [readingItem, setReadingItem] = useState(null);

  const filteredItems =
    activeCategory === 'all'
      ? content.items
      : content.items.filter((item) => item.category === activeCategory);

  const total = filteredItems.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  const selectCategory = (categoryId) => {
    setActiveCategory(categoryId);
    setActiveIndex(0);
  };

  const goNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const goPrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  return {
    lang,
    isRtl,
    content,
    activeCategory,
    selectCategory,
    filteredItems,
    activeIndex: safeIndex,
    total,
    goNext,
    goPrev,
    readingItem,
    setReadingItem,
  };
}