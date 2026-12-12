'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BRAND_CONFIG, NAV_CTA, NAV_ITEMS } from './nav.config';

const TRACKED_IDS = ['services', 'portfolio', 'about', 'contact'];

export function useNavbar() {
  const { t, i18n } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const rawLang = i18n.resolvedLanguage || i18n.language || 'en';
  const lang = rawLang.startsWith('ar') ? 'ar' : 'en';
  const isRtl = lang === 'ar';

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);

      if (y < 200) {
        setActiveId('home');
        return;
      }

      const probeY = y + window.innerHeight * 0.35;
      let current = 'home';

      for (const id of TRACKED_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + y;
        if (probeY >= top) {
          current = id;
        }
      }

      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsMobileOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleLanguage = () => {
    const nextLang = isRtl ? 'en' : 'ar';
    i18n.changeLanguage(nextLang);
    setIsMobileOpen(false);
  };

  const handleNavClick = (id) => {
    setActiveId(id);
    setIsMobileOpen(false);
  };

  return {
    lang,
    isRtl,
    isScrolled,
    activeId,
    isMobileOpen,
    setIsMobileOpen,
    toggleLanguage,
    handleNavClick,
    brand: {
      href: BRAND_CONFIG.href,
      initials: BRAND_CONFIG.initials,
      name: BRAND_CONFIG.name[lang],
    },
    links: NAV_ITEMS.map((item) => ({
      id: item.id,
      href: item.href,
      label: t(item.labelKey),
    })),
    cta: {
      id: NAV_CTA.id,
      href: NAV_CTA.href,
      label: t(NAV_CTA.labelKey),
    },
    nextLangBadge: isRtl ? 'EN' : 'AR',
    langSwitchAria: isRtl ? 'Switch to English' : 'التبديل إلى العربية',
  };
}