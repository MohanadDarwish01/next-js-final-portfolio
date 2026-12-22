export const PORTFOLIO_DETAILS = {
  en: {
    'healthcare-management-website': {
      caseStudy: {
        role: 'Lead Product Designer',
        timeline: '8 Weeks',
        platform: 'Web & Mobile',
        impact: '+42% Conversion',
        overview: {
          problem:
            'Fragmented course bundles, high drop-off during the checkout funnel, and rigid legacy learning interfaces made continuing medical education frustrating for doctors and medical students.',
          solution:
            'Introduced modular exam revisions, a frictionless 3-step checkout stepper, and responsive RTL-first virtual classrooms that dramatically reduced drop-offs and increased engagement.',
          tags: ['3-Step Checkout', 'RTL-First Architecture', 'Live Product'],
        },
        challenge: {
          summary:
            'Healthcare professionals often study between hospital shifts on mobile devices, yet the legacy portal required 7+ steps to enroll and lacked offline-friendly revision schedules.',
          painPoints: [
            'High cart abandonment on the legacy multi-page enrollment form.',
            'No unified view connecting live lectures, recorded revisions, and exam prep.',
            'Inconsistent Arabic/English layout switching across clinical tables.',
          ],
        },
        researchFindings: [
          '68% of learners accessed revision modules from mobile between clinical shifts.',
          'Consolidating bundle selection and payment into a 3-step drawer cut checkout time in half.',
        ],
        userFlows: {
          summary:
            'Restructured discovery-to-enrollment into three predictable steps with instant schedule previews.',
          images: [
            {
              id: 'flow-1',
              src: '/images/portfolio/healthcare-management-website.png',
              alt: 'Sawaed course discovery and checkout flow',
              caption: 'Unified Course Catalog & 3-Step Checkout Stepper',
            },
            {
              id: 'flow-2',
              src: '/images/portfolio/analytics-dashboard.png',
              alt: 'Student progress and live classroom schedule',
              caption: 'Live Classroom Schedule & Exam Revision Tracking',
            },
          ],
        },
        designSystem: {
          summary:
            'Built an RTL-first token architecture pairing high-contrast dark surfaces with accessible lime accents for clinical readability.',
          tokens: ['Color Tokens', 'RTL Spacing', 'Clinical Typography', 'Stepper States'],
          image: '/images/portfolio/ui-design-system.png',
        },
        finalImpact: {
          summary:
            'The redesigned platform unified course discovery, live classrooms, and checkout into a cohesive experience.',
          outcomes: [
            { label: 'Checkout Conversion', value: '+42%' },
            { label: 'Enrollment Steps', value: '7 → 3 Steps' },
            { label: 'Mobile Usability', value: 'RTL & LTR Native' },
          ],
          screenshots: [
            {
              id: 'final-1',
              src: '/images/portfolio/healthcare-management-website.png',
              alt: 'Sawaed final desktop and mobile dashboard',
              caption: 'Production Desktop & Mobile Classroom Experience',
            },
          ],
        },
      },
    },

    'nocturne-studio-editorial': {
      photoshoot: {
        camera: 'Sony A7IV',
        lens: '85mm f/1.4',
        lighting: 'Dual Rim',
        framesCount: 18,
        seriesName: 'Nocturne Studio Series',
        photos: [
          {
            id: 'noc-01',
            src: '/images/portfolio/brand-identity-platform.png',
            alt: 'Macro timepiece editorial frame with dramatic rim lighting',
            caption: '01 · Macro Chronometer — Dual Rim Key Light',
            aspectRatio: '16/10',
          },
          {
            id: 'noc-02',
            src: '/images/portfolio/creative-agency-landing-page.png',
            alt: 'Editorial portrait in low-key emerald studio lighting',
            caption: '02 · Studio Portrait — Low-Key Contrast',
            aspectRatio: '16/10',
          },
          {
            id: 'noc-03',
            src: '/images/portfolio/honda-automotive-website.png',
            alt: 'Sculpted industrial product silhouettes against dark backdrop',
            caption: '03 · Industrial Form — Specular Edge Study',
            aspectRatio: '16/10',
          },
          {
            id: 'noc-04',
            src: '/images/portfolio/ui-design-system.png',
            alt: 'Monochrome close-up of camera lens optics adjustment',
            caption: '04 · Optical Craft — Monochrome Detail',
            aspectRatio: '16/9',
          },
          {
            id: 'noc-05',
            src: '/images/portfolio/saas-marketing-website.png',
            alt: 'Behind-the-scenes studio lighting rig and softbox setup',
            caption: '05 · Set Architecture — Dual Softbox Rig',
            aspectRatio: '16/9',
          },
        ],
      },
    },

    'horizon-architectural-series': {
      photoshoot: {
        camera: 'Canon R5',
        lens: '24mm TS-E',
        lighting: 'Natural Dusk',
        framesCount: 14,
        seriesName: 'Horizon Architectural Series',
        photos: [
          {
            id: 'hor-01',
            src: '/images/portfolio/real-estate-marketplace.png',
            alt: 'Architectural facade at dusk',
            caption: '01 · Dusk Facade — Geometric Glass & Concrete',
            aspectRatio: '16/10',
          },
          {
            id: 'hor-02',
            src: '/images/portfolio/restaurant-booking-website.png',
            alt: 'Warm interior ambient lighting',
            caption: '02 · Interior Lounge — Ambient Shadow Play',
            aspectRatio: '16/10',
          },
          {
            id: 'hor-03',
            src: '/images/portfolio/travel-booking-portal.png',
            alt: 'Courtyard perspective',
            caption: '03 · Courtyard Axis — Tilt-Shift Perspective',
            aspectRatio: '16/10',
          },
          {
            id: 'hor-04',
            src: '/images/portfolio/brand-identity-platform.png',
            alt: 'Material detail',
            caption: '04 · Brushed Steel & Stone Detail',
            aspectRatio: '16/9',
          },
          {
            id: 'hor-05',
            src: '/images/portfolio/creative-agency-landing-page.png',
            alt: 'Gallery hallway',
            caption: '05 · Minimalist Gallery Corridor',
            aspectRatio: '16/9',
          },
        ],
      },
    },

    'pulse-brand-social-launch': {
      socialMedia: {
        brandPalette: ['#0A0C0A', '#B6F04A', '#22C55E', '#FFFFFF', '#27272A'],
        platformsCount: 3,
        assetsCount: 24,
        profile: {
          handle: 'pulse.brand',
          name: 'Pulse Launch Campaign',
          bio: 'Integrated design systems, motion kits & launch choreography.',
          postsCount: '24',
          followers: '12.8K',
        },
        assets: [
          {
            id: 'pulse-feed-1',
            category: 'feed',
            typeLabel: 'Feed',
            dimensions: '1080 × 1350',
            aspectRatio: '4/5',
            src: '/images/portfolio/social-media-platform.png',
            title: 'PULSE / THE NEXT ERA — Hero Launch Frame',
          },
          {
            id: 'pulse-carousel-1',
            category: 'carousel',
            typeLabel: 'Carousel',
            dimensions: '1080 × 1350',
            aspectRatio: '4/5',
            src: '/images/portfolio/ui-design-system.png',
            title: '01 / DESIGN SYSTEM — Scalable Motion Carousel',
            slides: [
              '/images/portfolio/ui-design-system.png',
              '/images/portfolio/saas-marketing-website.png',
              '/images/portfolio/creative-agency-landing-page.png',
            ],
          },
          {
            id: 'pulse-story-1',
            category: 'story',
            typeLabel: 'Story',
            dimensions: '1080 × 1920',
            aspectRatio: '9/16',
            src: '/images/portfolio/fitness-tracking-app.png',
            title: 'PULSE IS LIVE — Vertical Launch Story',
          },
          {
            id: 'pulse-feed-2',
            category: 'feed',
            typeLabel: 'Feed',
            dimensions: '1080 × 1080',
            aspectRatio: '1/1',
            src: '/images/portfolio/brand-identity-platform.png',
            title: 'Brand Grid System — Square Post',
          },
          {
            id: 'pulse-banner-1',
            category: 'banner',
            typeLabel: 'Ad Banner',
            dimensions: '1200 × 628',
            aspectRatio: '16/9',
            src: '/images/portfolio/saas-marketing-website.png',
            title: 'LinkedIn & X Launch Ad Banner',
          },
          {
            id: 'pulse-story-2',
            category: 'story',
            typeLabel: 'Story',
            dimensions: '1080 × 1920',
            aspectRatio: '9/16',
            src: '/images/portfolio/real-time-chat-app.png',
            title: 'Feature Teaser — Vertical 9:16',
          },
        ],
      },
    },

    'next-gen-motion-social-campaign': {
      socialMedia: {
        brandPalette: ['#0A0C0A', '#B6F04A', '#A1A1AA', '#FFFFFF'],
        platformsCount: 2,
        assetsCount: 16,
        profile: {
          handle: 'verve.motion',
          name: 'Verve Motion Studio',
          bio: 'Kinetic brand campaigns & 3D social toolkits.',
          postsCount: '16',
          followers: '8.4K',
        },
        assets: [
          {
            id: 'verve-feed-1',
            category: 'feed',
            typeLabel: 'Feed',
            dimensions: '1080 × 1350',
            aspectRatio: '4/5',
            src: '/images/portfolio/saas-marketing-website.png',
            title: 'Next-Gen Motion — Waveform Key Visual',
          },
          {
            id: 'verve-carousel-1',
            category: 'carousel',
            typeLabel: 'Carousel',
            dimensions: '1080 × 1350',
            aspectRatio: '4/5',
            src: '/images/portfolio/creative-agency-landing-page.png',
            title: 'Motion Principles — 3-Slide Breakdown',
            slides: [
              '/images/portfolio/creative-agency-landing-page.png',
              '/images/portfolio/ui-design-system.png',
              '/images/portfolio/social-media-platform.png',
            ],
          },
          {
            id: 'verve-story-1',
            category: 'story',
            typeLabel: 'Story',
            dimensions: '1080 × 1920',
            aspectRatio: '9/16',
            src: '/images/portfolio/fitness-tracking-app.png',
            title: 'Launch Countdown Story 9:16',
          },
        ],
      },
    },

    'ui-design-system': {
      branding: {
        introduction:
          'A token-driven visual identity and UI system engineered for enterprise clarity, dark-first legibility, and seamless Arabic/English mirroring.',
        concept:
          'Built around precision 8px spatial grids, obsidian surfaces, and high-energy lime accents that guide user attention without visual fatigue.',
        logoShowcase: {
          primaryName: 'DUAM Mark & Wordmark',
          variations: [
            {
              name: 'Primary Dark Lockup',
              description: 'Default signature on #0A0C0A obsidian surfaces.',
              variant: 'dark',
            },
            {
              name: 'Lime Accent Mark',
              description: 'High-impact campaign and badge treatment.',
              variant: 'lime',
            },
            {
              name: 'Monochrome Light',
              description: 'Clean inverted lockup for print and light surfaces.',
              variant: 'light',
            },
          ],
        },
        colorPalette: [
          { name: 'Obsidian Base', hex: '#0A0C0A', usage: 'Primary canvas & backgrounds' },
          { name: 'Surface Elevated', hex: '#121612', usage: 'Cards, panels & modals' },
          { name: 'Electric Lime', hex: '#B6F04A', usage: 'Primary CTA, active states & accents' },
          { name: 'Pure Ivory', hex: '#FFFFFF', usage: 'Primary headings & high-contrast text' },
          { name: 'Muted Zinc', hex: '#A1A1AA', usage: 'Secondary labels & metadata' },
        ],
        typography: [
          {
            role: 'Display & Headings (EN)',
            fontFamily: 'Outfit',
            weights: '600 · 700 · 900',
            sample: 'Precision Systems at Scale',
          },
          {
            role: 'Arabic Typography (AR)',
            fontFamily: 'Beiruti',
            weights: '500 · 700 · 800',
            sample: 'أنظمة تصميم رقمية متكاملة',
          },
        ],
        guidelines: [
          {
            title: 'RTL-First Token Mirroring',
            description:
              'Logical CSS properties (start/end) ensure every component mirrors automatically between English and Arabic.',
          },
          {
            title: 'Controlled Glow Hierarchy',
            description:
              'Lime glows are reserved strictly for active focus states and primary actions to preserve contrast.',
          },
        ],
        applications: [
          {
            id: 'brand-app-1',
            title: 'Component Token Library',
            category: 'Digital Portal',
            src: '/images/portfolio/ui-design-system.png',
          },
          {
            id: 'brand-app-2',
            title: 'Executive Dashboard Application',
            category: 'Product UI',
            src: '/images/portfolio/analytics-dashboard.png',
          },
          {
            id: 'brand-app-3',
            title: 'Brand Guidelines Portal',
            category: 'Documentation',
            src: '/images/portfolio/brand-identity-platform.png',
          },
        ],
      },
    },

    'brand-identity-platform': {
      branding: {
        introduction:
          'A living digital brand portal uniting architectural real-estate identity, stationery, signage, and downloadable media kits.',
        concept:
          'Translating architectural glass and structural geometry into a restrained dark luxury identity.',
        logoShowcase: {
          primaryName: 'Garnest Architectural Monogram',
          variations: [
            {
              name: 'Obsidian Signature',
              description: 'Primary architectural monogram on dark stone.',
              variant: 'dark',
            },
            {
              name: 'Lime Editorial',
              description: 'Digital badge and interactive highlight state.',
              variant: 'lime',
            },
            {
              name: 'Print Monochrome',
              description: 'Embossed stationery & signage specification.',
              variant: 'light',
            },
          ],
        },
        colorPalette: [
          { name: 'Night Stone', hex: '#0A0C0A', usage: 'Brand canvas' },
          { name: 'Graphite Glass', hex: '#141814', usage: 'Card containers' },
          { name: 'Signal Lime', hex: '#B6F04A', usage: 'Digital highlights' },
          { name: 'Alabaster', hex: '#F4F4F5', usage: 'Editorial typography' },
        ],
        typography: [
          {
            role: 'Editorial Display',
            fontFamily: 'Outfit',
            weights: '700 · 800',
            sample: 'Architectural Clarity & Form',
          },
        ],
        guidelines: [
          {
            title: 'Minimum Clear Space',
            description:
              'Maintain 1x monogram height clearance around all sides on digital and print collateral.',
          },
          {
            title: 'Signage & Packaging Contrast',
            description:
              'Use matte dark substrates with metallic or high-contrast ink treatments.',
          },
        ],
        applications: [
          {
            id: 'garnest-1',
            title: 'Digital Brand Portal',
            category: 'Web Guidelines',
            src: '/images/portfolio/brand-identity-platform.png',
          },
          {
            id: 'garnest-2',
            title: 'Property Marketplace UI',
            category: 'Digital Product',
            src: '/images/portfolio/real-estate-marketplace.png',
          },
        ],
      },
    },

    'honda-automotive-website': {
      webMotion: {
        overview:
          'An interactive automotive flagship experience combining trim comparison tools, transparent financing calculators, and fluid scroll-choreographed vehicle reveals.',
        liveUrl: null,
        desktopPreview: '/images/portfolio/honda-automotive-website.png',
        tabletPreview: '/images/portfolio/creative-agency-landing-page.png',
        mobilePreview: '/images/portfolio/fitness-tracking-app.png',
        technologies: [
          { name: 'Next.js', category: 'Framework' },
          { name: 'GSAP', category: 'Motion' },
          { name: 'Three.js', category: '3D Showcase' },
          { name: 'Tailwind CSS', category: 'Styling' },
        ],
        motionShowcase: {
          title: 'Trim Comparison & Interactive Configurator',
          description:
            'Hardware-accelerated transitions allow buyers to switch trims, inspect interior specs, and book test drives without full page reloads.',
          videoSrc: null,
          posterSrc: '/images/portfolio/honda-automotive-website.png',
          highlights: [
            '60fps scroll-linked spec reveals',
            'Instant trim & financing state transitions',
            'Full RTL/LTR responsive parity',
          ],
        },
        deliverablesList: [
          'Interactive Vehicle Showcase',
          'Trim & Financing Calculator',
          'Test-Drive Booking Flow',
          'Responsive Mobile Experience',
        ],
      },
    },
  },
  ar: {
    'healthcare-management-website': {
      caseStudy: {
        role: 'مصمم منتجات أول',
        timeline: '8 أسابيع',
        platform: 'ويب وموبايل',
        impact: '+42% نسبة التحويل',
        overview: {
          problem:
            'تشتت حزم الدورات، وارتفاع معدل الانسحاب أثناء الدفع، وتعقيد واجهات التعلم القديمة جعلت التعليم الطبي المستمر تجربة مرهقة للأطباء والطلاب.',
          solution:
            'تقديم مراجعات اختبارات مرنة، ومسار دفع سلس من 3 خطوات، وفصول افتراضية متجاوبة تدعم العربية أولاً مما قلل التسرب ورفع التفاعل.',
          tags: ['دفع من 3 خطوات', 'هيكلة RTL أولاً', 'منتج مباشر'],
        },
        challenge: {
          summary:
            'غالباً ما يدرس الممارسون الصحيون بين المناوبات عبر الهاتف، بينما كانت البوابة القديمة تتطلب أكثر من 7 خطوات للتسجيل.',
          painPoints: [
            'معدل ترك سلة مرتفع في نموذج التسجيل متعدد الصفحات.',
            'عدم وجود عرض موحد يربط البث المباشر بالمراجعات المسجلة والاختبارات.',
            'تفاوت تناسق الجداول الطبية بين العربية والإنجليزية.',
          ],
        },
        researchFindings: [
          '68% من المتعلمين يتصفحون وحدات المراجعة عبر الهاتف بين المناوبات.',
          'دمج اختيار الحزمة والدفع في 3 خطوات اختصر وقت التسجيل إلى النصف.',
        ],
        userFlows: {
          summary:
            'إعادة هيكلة رحلة الاكتشاف إلى التسجيل في ثلاث خطوات واضحة مع معاينة فورية للجدول.',
          images: [
            {
              id: 'flow-1',
              src: '/images/portfolio/healthcare-management-website.png',
              alt: 'تدفق اكتشاف الدورات والدفع في سواعد',
              caption: 'كتالوج الدورات الموحد ومسار الدفع من 3 خطوات',
            },
            {
              id: 'flow-2',
              src: '/images/portfolio/analytics-dashboard.png',
              alt: 'تقدم الطالب وجدول الفصول المباشرة',
              caption: 'جدول الفصول المباشرة ومتابعة مراجعة الاختبارات',
            },
          ],
        },
        designSystem: {
          summary:
            'بناء نظام رموز تصميمية يدعم RTL أولاً مع تباين عالٍ ولمسات خضراء واضحة لراحة القراءة.',
          tokens: ['رموز الألوان', 'مسافات RTL', 'تايبوغرافي طبي', 'حالات الخطوات'],
          image: '/images/portfolio/ui-design-system.png',
        },
        finalImpact: {
          summary:
            'وحّدت المنصة الجديدة اكتشاف الدورات والفصول المباشرة والدفع في تجربة متماسكة.',
          outcomes: [
            { label: 'تحويل الدفع', value: '+42%' },
            { label: 'خطوات التسجيل', value: '7 ← 3 خطوات' },
            { label: 'توافق الموبايل', value: 'دعم RTL و LTR' },
          ],
          screenshots: [
            {
              id: 'final-1',
              src: '/images/portfolio/healthcare-management-website.png',
              alt: 'الواجهة النهائية لمنصة سواعد',
              caption: 'تجربة الفصول الدراسية على سطح المكتب والموبايل',
            },
          ],
        },
      },
    },
    'nocturne-studio-editorial': {
      photoshoot: {
        camera: 'Sony A7IV',
        lens: '85mm f/1.4',
        lighting: 'إضاءة مزدوجة',
        framesCount: 18,
        seriesName: 'سلسلة استوديو نوكتورن',
        photos: [
          {
            id: 'noc-01',
            src: '/images/portfolio/brand-identity-platform.png',
            alt: 'تصوير ماكرو لساعة فاخرة بإضاءة حافة مزدوجة',
            caption: '01 · ساعة كرونوغراف — إضاءة حافة مزدوجة',
            aspectRatio: '16/10',
          },
          {
            id: 'noc-02',
            src: '/images/portfolio/creative-agency-landing-page.png',
            alt: 'بورتريه تحريري بإضاءة داكنة',
            caption: '02 · بورتريه استوديو — تباين داكن',
            aspectRatio: '16/10',
          },
          {
            id: 'noc-03',
            src: '/images/portfolio/honda-automotive-website.png',
            alt: 'لقطة منتجات صناعية على خلفية داكنة',
            caption: '03 · خطوط صناعية — دراسة انعكاس',
            aspectRatio: '16/10',
          },
          {
            id: 'noc-04',
            src: '/images/portfolio/ui-design-system.png',
            alt: 'تفاصيل عدسة الكاميرا بالأبيض والأسود',
            caption: '04 · دقة البصريات — تفاصيل أحادية اللون',
            aspectRatio: '16/9',
          },
          {
            id: 'noc-05',
            src: '/images/portfolio/saas-marketing-website.png',
            alt: 'كواليس تجهيز الإضاءة في الاستوديو',
            caption: '05 · هندسة الاستوديو — إعداد الإضاءة',
            aspectRatio: '16/9',
          },
        ],
      },
    },
    'pulse-brand-social-launch': {
      socialMedia: {
        brandPalette: ['#0A0C0A', '#B6F04A', '#22C55E', '#FFFFFF', '#27272A'],
        platformsCount: 3,
        assetsCount: 24,
        profile: {
          handle: 'pulse.brand',
          name: 'حملة إطلاق Pulse',
          bio: 'نظام تصميم حملات السوشيال ميديا وحزم الإطلاق البصرية.',
          postsCount: '24',
          followers: '12.8K',
        },
        assets: [
          {
            id: 'pulse-feed-1',
            category: 'feed',
            typeLabel: 'منشور',
            dimensions: '1080 × 1350',
            aspectRatio: '4/5',
            src: '/images/portfolio/social-media-platform.png',
            title: 'PULSE / THE NEXT ERA — البوست الرئيسي',
          },
          {
            id: 'pulse-carousel-1',
            category: 'carousel',
            typeLabel: 'كاروسيل',
            dimensions: '1080 × 1350',
            aspectRatio: '4/5',
            src: '/images/portfolio/ui-design-system.png',
            title: '01 / نظام التصميم — كاروسيل تفاعلي',
            slides: [
              '/images/portfolio/ui-design-system.png',
              '/images/portfolio/saas-marketing-website.png',
              '/images/portfolio/creative-agency-landing-page.png',
            ],
          },
          {
            id: 'pulse-story-1',
            category: 'story',
            typeLabel: 'ستوري',
            dimensions: '1080 × 1920',
            aspectRatio: '9/16',
            src: '/images/portfolio/fitness-tracking-app.png',
            title: 'PULSE IS LIVE — ستوري الإطلاق العمودي',
          },
          {
            id: 'pulse-feed-2',
            category: 'feed',
            typeLabel: 'منشور',
            dimensions: '1080 × 1080',
            aspectRatio: '1/1',
            src: '/images/portfolio/brand-identity-platform.png',
            title: 'شبكة الهوية البصرية — منشور مربع',
          },
          {
            id: 'pulse-banner-1',
            category: 'banner',
            typeLabel: 'بانر إعلاني',
            dimensions: '1200 × 628',
            aspectRatio: '16/9',
            src: '/images/portfolio/saas-marketing-website.png',
            title: 'بانر إعلاني لمنصات الأعمال',
          },
          {
            id: 'pulse-story-2',
            category: 'story',
            typeLabel: 'ستوري',
            dimensions: '1080 × 1920',
            aspectRatio: '9/16',
            src: '/images/portfolio/real-time-chat-app.png',
            title: 'تشويق المزايا — ستوري 9:16',
          },
        ],
      },
    },
  },
};
