my-fainal-portfolio/
├── app/
│   ├── (dashboard)/
│   ├── (public)/
│   │   ├── layout.jsx
│   │   └── page.jsx
│   ├── styles/
│   │   └── globals.css
│   ├── favicon.ico
│   ├── globals.css
│   └── layout.js
├── components/
│   ├── common/
│   │   ├── CenteredCarousel.jsx
│   │   ├── SectionScrollReveal.jsx
│   │   └── Skeleton.jsx
│   ├── layout/
│   │   ├── footer/
│   │   │   ├── components/
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── FooterBottomBar.jsx
│   │   │   │   ├── FooterBrandBlock.jsx
│   │   │   │   ├── FooterContactBlock.jsx
│   │   │   │   └── FooterNavColumns.jsx
│   │   │   ├── data/
│   │   │   │   └── footer.data.js
│   │   │   └── hooks/
│   │   │       └── useFooterContent.js
│   │   └── navbar/
│   │       ├── MainNavbar.jsx
│   │       ├── nav.config.js
│   │       └── useNavbar.js
│   ├── providers/
│   │   └── AppProviders.jsx
│   └── ui/
│       ├── LangSwitch.jsx
│       ├── ScrollToTop.jsx
│       ├── SectionHeader.jsx
│       ├── TextLink.jsx
│       └── ThemeToggle.jsx
├── config/
│   └── navigation.js
├── features/
│   ├── about/
│   │   ├── components/
│   │   │   ├── AboutChapterItem.jsx
│   │   │   ├── AboutPortraitCard.jsx
│   │   │   └── AboutSection.jsx
│   │   ├── data/
│   │   │   └── about.data.js
│   │   └── hooks/
│   │       └── useAboutContent.js
│   ├── hero/
│   │   ├── components/
│   │   │   ├── HeroCanvas.jsx
│   │   │   ├── HeroIntroText.jsx
│   │   │   ├── HeroLoader.jsx
│   │   │   ├── HeroOverlay.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   └── HeroSocials.jsx
│   │   ├── hooks/
│   │   │   ├── useHeroBreakpoint.js
│   │   │   └── useHeroContent.js
│   │   └── services/
│   │       ├── hero.mock.js
│   │       └── hero.service.js
│   ├── news/
│   │   ├── components/
│   │   │   ├── NewsCardStack.jsx
│   │   │   ├── NewsCardVisual.jsx
│   │   │   ├── NewsFeedItem.jsx
│   │   │   ├── NewsReaderModal.jsx
│   │   │   ├── NewsSection.jsx
│   │   │   └── NewsSpotlightCard.jsx
│   │   ├── data/
│   │   │   └── news.data.js
│   │   └── hooks/
│   │       └── useNewsDeck.js
│   ├── portfolio/
│   │   ├── components/
│   │   │   ├── PortfolioSection.jsx
│   │   │   ├── PortfolioSwiper.jsx
│   │   │   ├── ProjectCard.jsx
│   │   │   └── ProjectPreview.jsx
│   │   ├── data/
│   │   │   └── portfolio.data.js
│   │   └── hooks/
│   │       └── usePortfolioContent.js
│   ├── services/
│   │   ├── components/
│   │   │   ├── AnimatedServiceIcon.jsx
│   │   │   ├── ServiceCard.jsx
│   │   │   ├── ServicesBackground.jsx
│   │   │   ├── ServicesSection.jsx
│   │   │   └── ServicesSwiper.jsx
│   │   ├── data/
│   │   │   └── services.data.js
│   │   ├── hooks/
│   │   │   └── useServicesContent.js
│   │   └── services/
│   │       ├── services.mock.js
│   │       └── services.service.js
│   └── stats/
│       ├── components/
│       │   ├── StatBentoCard.jsx
│       │   ├── StatsSection.jsx
│       │   └── StatVisuals.jsx
│       ├── data/
│       │   └── stats.data.js
│       └── hooks/
│           └── useStatsContent.js
├── hooks/
│   └── useFrameSequence.js
├── lib/
│   ├── i18n/
│   │   ├── index.js
│   │   └── resources.js
│   └── utils.js
├── public/
│   ├── frames/
│   │   └── hero/
│   │       ├── desktop/
│   │       ├── laptop/
│   │       ├── mobile/
│   │       └── tablet/
│   ├── images/
│   │   ├── about/
│   │   │   └── about-portrait.png
│   │   ├── portfolio/          # 21 project & background PNGs
│   │   └── logo-signature.png
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── .gitignore
├── AGENTS.md
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── package-lock.json
├── package.json
└── README.md