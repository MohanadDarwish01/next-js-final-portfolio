import { HERO_MOCK_BY_LANG } from './hero.mock';

// Maps raw data (local mock now, API JSON later) into the exact UI shape
export function mapHeroToViewModel(raw, scrollExploreLabel) {
  return {
    intro: {
      topPrefix: raw.intro.topPrefix,
      topHighlight: raw.intro.topHighlight,
      mainWord: raw.intro.mainWord,
      bottomAccent: raw.intro.bottomAccent,
      verticalList: raw.intro.verticalList,
      scrollExplore: scrollExploreLabel,
    },
    overlay: {
      availability: raw.availability,
      typewriterPrefix: raw.typewriterPrefix,
      typewriterWords: raw.typewriterWords,
      primaryCta: {
        label: raw.primaryCtaLabel,
        href: raw.primaryCtaHref,
      },
      secondaryCta: {
        label: raw.secondaryCtaLabel,
        href: raw.secondaryCtaHref,
      },
      socials: raw.socials,
    },
  };
}

// Synchronous local provider (zero SSR hydration mismatch today)
export function getLocalHeroData(lang) {
  const key = lang?.startsWith('ar') ? 'ar' : 'en';
  return HERO_MOCK_BY_LANG[key] || HERO_MOCK_BY_LANG.en;
}

// Ready-to-use async API provider for later
export async function fetchHeroDataFromApi(lang) {
  const key = lang?.startsWith('ar') ? 'ar' : 'en';
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!baseUrl) {
    return getLocalHeroData(key);
  }

  try {
    const res = await fetch(`${baseUrl}/hero?lang=${key}`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) return getLocalHeroData(key);
    return res.json();
  } catch {
    return getLocalHeroData(key);
  }
}