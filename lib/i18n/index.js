import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resources } from './resources';

export const DEFAULT_LANG = 'en';
export const LANG_COOKIE_KEY = 'portfolio_lang';

export function createI18nInstance(lng = DEFAULT_LANG) {
  const instance = i18next.createInstance();

  instance.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng: DEFAULT_LANG,
    supportedLngs: ['en', 'ar'],
    initImmediate: false,
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
      bindI18n: 'languageChanged loaded',
    },
  });

  return instance;
}