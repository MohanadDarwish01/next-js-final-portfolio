'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitPullRequestDraft,
  HomeIcon,
  Lightbulb,
  Mail,
  Menu,
  User,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MAIN_NAV_LINKS } from '@/config/navigation';
import { cn } from '@/lib/utils';
import TextLink from '../../ui/TextLink';
import LangSwitch from '../../ui/LangSwitch';

const ICON_MAP = {
  home: HomeIcon,
  projects: Lightbulb,
  services: GitPullRequestDraft,
  about: User,
  contact: Mail,
};

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

export default function MainNavbar({
  links = MAIN_NAV_LINKS,
  scrollThreshold = 80,
  showLangSwitch = true,
  hideActionsOnScroll = true,
  className = '',
}) {
  const { t } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > scrollThreshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [scrollThreshold]);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)');
    const onChange = () => {
      setIsDesktop(mql.matches);
      if (mql.matches) setMobileOpen(false);
    };
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isCompact = isScrolled && isDesktop;
  const showDesktopActions = !hideActionsOnScroll || !isCompact;

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: SMOOTH_EASE }}
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-[999] flex flex-col items-center px-4 pt-4 sm:px-6 sm:pt-5',
        className
      )}
    >
      {/* Top gradient fade backdrop behind navbar on scroll */}
      {/* <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-[#0a0c0a] via-[#0a0c0a]/75 to-transparent transition-opacity duration-300 sm:h-32',
          isScrolled ? 'opacity-100' : 'opacity-0'
        )}
      /> */}

      {/* Floating Rounded Glass Bar */}
      <motion.div
        layout
        transition={{ duration: 0.38, ease: SMOOTH_EASE }}
        className={cn(
          'pointer-events-auto relative flex items-center justify-between overflow-hidden rounded-full  bg-[#121412]/50 backdrop-blur-xl transition-shadow duration-300',
          isCompact
            ? 'w-fit gap-1 px-3 py-2 shadow-[0_16px_48px_rgba(0,0,0,0.45)]'
            : 'w-full max-w-6xl gap-4 px-4 py-2.5 shadow-[0_10px_35px_rgba(0,0,0,0.22)] md:px-4 md:py-3'
        )}
      >
        {/* Subtle VisionOS top sheen */}
        <div className="pointer-events-none absolute inset-0 " />

        {/* Desktop Links */}
        <motion.nav
          layout="position"
          transition={{ duration: 0.38, ease: SMOOTH_EASE }}
          aria-label="Main navigation"
          className="relative z-10 hidden items-center gap-1 md:flex"
        >
          {links.map((item) => {
            const Icon = ICON_MAP[item.icon];
            return (
              <TextLink
                key={item.id || item.route}
                route={item.route}
                label={t(item.labelKey, item.fallback)}
                icon={Icon ? <Icon className="h-4 w-4" /> : null}
                compact={isCompact}
              />
            );
          })}
        </motion.nav>

        {/* Actions (Lang Switch + Mobile Menu) */}
        <AnimatePresence initial={false}>
          {(showDesktopActions || !isDesktop) && (
            <motion.div
              key="nav-actions"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: isDesktop ? 'auto' : '100%' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.25, ease: SMOOTH_EASE }}
              className="relative z-10 overflow-hidden"
            >
              <div
                className={cn(
                  'flex items-center gap-2 md:ps-1',
                  !isDesktop &&
                  (showLangSwitch
                    ? 'w-full justify-between'
                    : 'w-full justify-end')
                )}
              >
                {showLangSwitch && <LangSwitch />}

                <button
                  type="button"
                  onClick={() => setMobileOpen((prev) => !prev)}
                  aria-label="Toggle navigation menu"
                  aria-expanded={mobileOpen}
                  aria-controls="mobile-nav-menu"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--nav-control-border)] bg-[var(--nav-control-bg)] text-[var(--color-text-primary)] backdrop-blur-md transition-colors hover:border-[var(--color-primary)]/50 hover:text-[var(--color-primary)] md:hidden"
                >
                  {mobileOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && !isDesktop && (
          <motion.nav
            id="mobile-nav-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: SMOOTH_EASE }}
            aria-label="Mobile navigation"
            className="pointer-events-auto mt-3 flex w-full max-w-6xl flex-col gap-1 rounded-3xl bg-[var(--color-bg-glass)] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:hidden"
          >
            {links.map((item) => {
              const Icon = ICON_MAP[item.icon];
              return (
                <TextLink
                  key={item.id || item.route}
                  route={item.route}
                  label={t(item.labelKey, item.fallback)}
                  icon={Icon ? <Icon className="h-4 w-4" /> : null}
                  onClick={() => setMobileOpen(false)}
                  className="w-full justify-start px-4 py-3 text-base"
                />
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}