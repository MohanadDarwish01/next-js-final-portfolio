const SHARED_ITEMS_META = {
  frontend: {
    id: 'frontend',
    number: '01',
    icon: 'code',
    featured: true,
    href: '#contact',
  },
  uiux: {
    id: 'uiux',
    number: '02',
    icon: 'layers',
    featured: true,
    href: '#contact',
  },
  branding: {
    id: 'branding',
    number: '03',
    icon: 'palette',
    featured: false,
    href: '#contact',
  },
  graphic: {
    id: 'graphic',
    number: '04',
    icon: 'pen',
    featured: false,
    href: '#contact',
  },
  motion: {
    id: 'motion',
    number: '05',
    icon: 'sparkles',
    featured: false,
    href: '#contact',
  },
};

export const SERVICES_MOCK_BY_LANG = {
  en: {
    eyebrow: 'HOW I CAN HELP',
    heading: "Let's bring your",
    headingAccent: 'next idea to life',
    subtitle:
      "Whether you're starting from a rough sketch or scaling a live product, I blend thoughtful design and clean code to make the journey smooth and stress-free.",
    ctaLabel: "Let's talk about this",
    bottomBanner: {
      title: 'Not sure which one fits your project?',
      description:
        "No worries—tell me what you're building and we'll map out the best starting point together.",
      ctaLabel: 'Say Hi & Chat',
      href: '#contact',
    },
    items: [
      {
        ...SHARED_ITEMS_META.frontend,
        badge: 'Most Requested',
        title: 'Frontend Development',
        description:
          'Fast, responsive Next.js web apps built with clean architecture and effortless English/Arabic support.',
        deliverables: ['Next.js & React', 'Tailwind CSS', 'API Integration', 'Speed & SEO'],
      },
      {
        ...SHARED_ITEMS_META.uiux,
        badge: 'End-to-End',
        title: 'UI / UX Design',
        description:
          'Friendly, intuitive web and mobile interfaces backed by real user flows and scalable Figma design systems.',
        deliverables: ['Design Systems', 'Web & Mobile UI', 'User Flows', 'Prototypes'],
      },
      {
        ...SHARED_ITEMS_META.branding,
        badge: null,
        title: 'Brand Identity',
        description:
          'Memorable visual identities, color palettes, and typography systems that give your product a distinct voice.',
        deliverables: ['Visual Identity', 'Color & Type', 'Brand Guidelines'],
      },
      {
        ...SHARED_ITEMS_META.graphic,
        badge: null,
        title: 'Graphic Design',
        description:
          'Scroll-stopping social assets, launch visuals, and clear pitch decks that communicate your story at a glance.',
        deliverables: ['Launch Visuals', 'Pitch Decks', 'Social Media Kits'],
      },
      {
        ...SHARED_ITEMS_META.motion,
        badge: 'Extra Spark',
        title: 'Creative Motion',
        description:
          'Playful micro-interactions and scroll-driven animations that make your website feel genuinely alive.',
        deliverables: ['GSAP ScrollTrigger', 'Micro-Interactions', 'Fluid Transitions'],
      },
    ],
  },
  ar: {
    eyebrow: 'كيف يمكنني مساعدتك؟',
    heading: 'لنحوّل فكرتك إلى',
    headingAccent: 'تجربة لا تُنسى',
    subtitle:
      'سواء كنت تبدأ من فكرة أولية أو تطوّر منتجاً قائماً، أجمع بين التصميم المدروس والكود النظيف لتكون رحلة مشروعك سلسة وممتعة.',
    ctaLabel: 'لنبدأ الحديث عن مشروعك',
    bottomBanner: {
      title: 'غير متأكد أي خدمة تناسب مشروعك؟',
      description:
        'لا تقلق—شاركني فكرتك وسنختار معاً أنسب نقطة بداية وخطة عمل واضحة.',
      ctaLabel: 'لنتحدث معاً',
      href: '#contact',
    },
    items: [
      {
        ...SHARED_ITEMS_META.frontend,
        badge: 'الأكثر طلباً',
        title: 'تطوير الواجهات الأمامية',
        description:
          'تطبيقات ويب سريعة ومتجاوبة بـ Next.js بهيكلة نظيفة ودعم سلس للغتين العربية والإنجليزية.',
        deliverables: ['Next.js و React', 'Tailwind CSS', 'ربط الـ API', 'سرعة وأداء عالٍ'],
      },
      {
        ...SHARED_ITEMS_META.uiux,
        badge: 'شامل ومتكامل',
        title: 'تصميم UI / UX',
        description:
          'واجهات ويب وموبايل مريحة وسهلة الاستخدام مبنية على رحلة مستخدم واضحة ونظام تصميم متكامل على Figma.',
        deliverables: ['أنظمة التصميم', 'واجهات ويب وموبايل', 'رحلة المستخدم', 'نماذج تفاعلية'],
      },
      {
        ...SHARED_ITEMS_META.branding,
        badge: null,
        title: 'الهوية البصرية',
        description:
          'هوية بصرية مميزة وألوان وخطوط متناغمة تمنح علامتك التجارية حضوراً قريباً ولافتاً للنظر.',
        deliverables: ['نظام الهوية', 'الألوان والخطوط', 'دليل العلامة'],
      },
      {
        ...SHARED_ITEMS_META.graphic,
        badge: null,
        title: 'التصميم الجرافيكي',
        description:
          'تصاميم إعلانية جذابة ومحتوى سوشيال ميديا وعروض تقديمية توصل رسالتك بوضوح وأناقة.',
        deliverables: ['تصاميم الحملات', 'عروض تقديمية', 'محتوى السوشيال ميديا'],
      },
      {
        ...SHARED_ITEMS_META.motion,
        badge: 'لمسة حيوية',
        title: 'الحركة التفاعلية',
        description:
          'تفاعلات دقيقة وحركات مرتبطة بالتمرير تمنح موقعك روحاً وتجربة استخدام ممتعة وتبقى في الذاكرة.',
        deliverables: ['GSAP ScrollTrigger', 'تفاعلات دقيقة', 'انتقالات سلسة'],
      },
    ],
  },
};