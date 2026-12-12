'use client';

import { useEffect, useState } from 'react';

const QUERIES = {
  desktop: '(min-width: 1536px)',
  laptop: '(min-width: 1024px)',
  tablet: '(min-width: 640px)',
};

function getCurrentVariant() {
  if (window.matchMedia(QUERIES.desktop).matches) return 'desktop';
  if (window.matchMedia(QUERIES.laptop).matches) return 'laptop';
  if (window.matchMedia(QUERIES.tablet).matches) return 'tablet';
  return 'mobile';
}

export function useHeroBreakpoint() {
  // نبدأ بـ null عشان SSR في Next.js ميحمّلش صور الديسكتوب بالغلط على الموبايل
  const [variant, setVariant] = useState(null);

  useEffect(() => {
    const update = () => setVariant(getCurrentVariant());
    update();

    const mediaLists = Object.values(QUERIES).map((q) => window.matchMedia(q));
    mediaLists.forEach((mql) => mql.addEventListener('change', update));

    return () => {
      mediaLists.forEach((mql) => mql.removeEventListener('change', update));
    };
  }, []);

  return variant;
}