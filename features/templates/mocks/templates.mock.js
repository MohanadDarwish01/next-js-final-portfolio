import { createContentBlock, DEFAULT_THEME_CONFIG } from '@/features/projects/schemas/project.contracts';

export const TEMPLATES_MOCK = [
  {
    id: 'tpl_blank',
    slug: 'blank',
    name: { en: 'Blank Canvas', ar: 'مشروع فارغ' },
    description: {
      en: 'Start from an empty canvas and compose your own block sequence.',
      ar: 'ابدأ من مساحة فارغة وقم ببناء تسلسل الكتل الخاص بك بحرية.',
    },
    categoryId: 'web',
    isSystem: true,
    coverImage: '/images/portfolio/ui-design-system.png',
    themeConfig: { ...DEFAULT_THEME_CONFIG },
    blocks: [],
  },
  {
    id: 'tpl_uiux',
    slug: 'ui-ux-case-study',
    name: { en: 'UI/UX Case Study', ar: 'دراسة حالة UI/UX' },
    description: {
      en: 'Structured storytelling with problem framing, user journey, wireframes, design system, and final UI.',
      ar: 'سرد منظم يشمل المشكلة، رحلة المستخدم، المخططات الأولية، نظام التصميم، والواجهات النهائية.',
    },
    categoryId: 'design-system',
    isSystem: true,
    coverImage: '/images/portfolio/ui-design-system.png',
    themeConfig: { ...DEFAULT_THEME_CONFIG, heroLayout: 'editorial' },
    blocks: [
      createContentBlock({
        type: 'heading',
        content: { text: '01. Problem & Opportunity', level: 'h2', chapterId: 'problem', isChapter: true },
      }),
      createContentBlock({
        type: 'paragraph',
        content: {
          text: 'Outline the core user friction, business goals, and measurable outcomes targeted by this redesign.',
        },
      }),
      createContentBlock({
        type: 'user_journey',
        content: {
          title: 'User Journey & Friction Points',
          stages: [
            { stage: 'Discovery', action: 'Lands on product', emotion: 'Curious', painPoint: 'Unclear value proposition' },
            { stage: 'Onboarding', action: 'Creates workspace', emotion: 'Focused', painPoint: 'Too many required fields' },
            { stage: 'Activation', action: 'Publishes first item', emotion: 'Delighted', painPoint: 'Needs instant preview' },
          ],
        },
      }),
      createContentBlock({
        type: 'heading',
        content: { text: '02. Visual System & Screens', level: 'h2', chapterId: 'screens', isChapter: true },
      }),
      createContentBlock({
        type: 'ui_screen_gallery',
        content: {
          title: 'Key Product Screens',
          screens: [
            { title: 'Workspace Overview', image: '/images/portfolio/ui-design-system.png', caption: 'Tokenized dark surface' },
            { title: 'Analytics Module', image: '/images/portfolio/analytics-dashboard.png', caption: 'Real-time KPIs' },
          ],
        },
      }),
    ],
  },
  {
    id: 'tpl_software',
    slug: 'software-engineering',
    name: { en: 'Software Engineering Project', ar: 'مشروع هندسة برمجيات' },
    description: {
      en: 'Built for technical depth: live interactive demo, architecture diagram, code snippet, API docs, and metrics.',
      ar: 'مصمم للعمق التقني: عرض حي تفاعلي، مخطط معماري، مقاطع كود، توثيق API، ومؤشرات الأداء.',
    },
    categoryId: 'dashboard',
    isSystem: true,
    coverImage: '/images/portfolio/ecommerce-dashboard.png',
    themeConfig: { ...DEFAULT_THEME_CONFIG, typographyPreset: 'technical' },
    blocks: [
      createContentBlock({
        type: 'heading',
        content: { text: 'Live Interactive Application', level: 'h2', chapterId: 'live-demo', isChapter: true },
      }),
      createContentBlock({
        type: 'website_embed',
        content: {
          url: '/demo/interactive-saas',
          title: 'Interactive SaaS Console Preview',
          description: 'Switch between desktop, tablet, and mobile viewports to test the responsive layout.',
          fallbackImage: '/images/portfolio/ecommerce-dashboard.png',
          clickToLoad: false,
        },
        settings: { device: 'desktop', height: 560, showBrowserFrame: true, allowFullscreen: true },
      }),
      createContentBlock({
        type: 'architecture_diagram',
        content: {
          title: 'System Architecture',
          diagramType: 'flowchart',
          code: 'flowchart LR\n  Client[Next.js App] --> Edge[Edge Cache]\n  Edge --> API[API Gateway]\n  API --> DB[(PostgreSQL)]',
          caption: 'High-level request lifecycle and caching topology.',
        },
      }),
      createContentBlock({
        type: 'tech_stack',
        content: {
          title: 'Core Stack',
          items: [
            { name: 'Next.js 16', category: 'Frontend', version: '16.x', description: 'App Router & RSC' },
            { name: 'Tailwind CSS', category: 'Styling', version: '4.x', description: 'Design token CSS' },
            { name: 'PostgreSQL', category: 'Database', version: '16', description: 'Relational + JSONB' },
          ],
        },
      }),
      createContentBlock({
        type: 'code_snippet',
        content: {
          filename: 'lib/cache/revalidate.js',
          language: 'javascript',
          code: 'export async function revalidateProject(slug) {\n  return { revalidated: true, slug, timestamp: Date.now() };\n}',
          showLineNumbers: true,
        },
      }),
    ],
  },
  {
    id: 'tpl_photography',
    slug: 'photography',
    name: { en: 'Photography & Visual Essay', ar: 'التصوير الفوتوغرافي' },
    description: {
      en: 'Gallery-first presentation featuring full-bleed visuals, masonry grids, and before/after grading.',
      ar: 'عرض يركز على الصور عبر معارض متجاورة وشبكات حرة ومقارنات قبل وبعد.',
    },
    categoryId: 'photography',
    isSystem: true,
    coverImage: '/images/portfolio/travel-booking-portal.png',
    themeConfig: { ...DEFAULT_THEME_CONFIG, heroLayout: 'fullbleed', sectionSpacing: 'airy' },
    blocks: [
      createContentBlock({
        type: 'image_with_caption',
        content: {
          url: '/images/portfolio/travel-booking-portal.png',
          alt: 'Editorial Hero Frame',
          caption: 'Shot on 35mm — natural golden-hour lighting.',
          aspectRatio: '16/9',
        },
      }),
      createContentBlock({
        type: 'masonry_gallery',
        content: {
          title: 'Selected Frames',
          columns: 3,
          images: [
            { url: '/images/portfolio/restaurant-booking-website.png', alt: 'Interior atmosphere', caption: 'Warm ambient light' },
            { url: '/images/portfolio/real-estate-marketplace.png', alt: 'Architectural symmetry', caption: 'Modern facade' },
            { url: '/images/portfolio/travel-booking-portal.png', alt: 'Coastal horizon', caption: 'Wide landscape' },
          ],
        },
      }),
    ],
  },
  {
    id: 'tpl_branding',
    slug: 'branding',
    name: { en: 'Branding & Identity', ar: 'الهوية البصرية' },
    description: {
      en: 'Showcase logo variations, color palettes, typography scales, and brand applications.',
      ar: 'استعراض تنوعات الشعار ولوحات الألوان ومقاييس الخطوط وتطبيقات الهوية.',
    },
    categoryId: 'design-system',
    isSystem: true,
    coverImage: '/images/portfolio/brand-identity-platform.png',
    themeConfig: { ...DEFAULT_THEME_CONFIG, accentColor: '#f472b6' },
    blocks: [
      createContentBlock({
        type: 'brand_identity',
        content: {
          brandName: 'Aura Studio',
          tagline: 'Precision meets expressive craft.',
          story: 'A modular visual identity built to scale across digital products and physical print.',
          image: '/images/portfolio/brand-identity-platform.png',
        },
      }),
      createContentBlock({
        type: 'color_palette',
        content: {
          title: 'Brand Color System',
          colors: [
            { name: 'Obsidian Base', hex: '#0A0C0A', role: 'Primary Background' },
            { name: 'Electric Lime', hex: '#B6F04A', role: 'Primary Accent' },
            { name: 'Pure Chalk', hex: '#FFFFFF', role: 'Primary Ink' },
            { name: 'Slate Muted', hex: '#A1A1AA', role: 'Secondary Ink' },
          ],
        },
      }),
      createContentBlock({
        type: 'typography_showcase',
        content: {
          title: 'Typography Specimen',
          primaryFont: 'Outfit',
          secondaryFont: 'Beiruti',
          sampleHeadline: 'Crafting unmistakable digital identities.',
          sampleBody: 'Balanced geometric proportions paired with crisp Arabic calligraphy.',
        },
      }),
    ],
  },
  {
    id: 'tpl_social',
    slug: 'social-media-campaign',
    name: { en: 'Social Media Campaign', ar: 'حملة تواصل اجتماعي' },
    description: {
      en: 'Multi-platform campaign deck with bento visuals, social post previews, and engagement metrics.',
      ar: 'عرض متكامل للحملات مع شبكات بصرية ومعاينات المنشورات ونتائج التفاعل.',
    },
    categoryId: 'social',
    isSystem: true,
    coverImage: '/images/portfolio/social-media-platform.png',
    themeConfig: { ...DEFAULT_THEME_CONFIG },
    blocks: [
      createContentBlock({
        type: 'social_campaign',
        content: {
          campaignName: 'Creator Launch 2025',
          platforms: ['Instagram', 'X / Twitter', 'LinkedIn'],
          posts: [
            { platform: 'Instagram', format: 'Carousel 4:5', headline: 'Meet the new workflow', image: '/images/portfolio/social-media-platform.png' },
            { platform: 'LinkedIn', format: 'Launch Card', headline: 'How we cut publishing time by 60%', image: '/images/portfolio/creative-agency-landing-page.png' },
          ],
        },
      }),
      createContentBlock({
        type: 'project_metrics',
        content: {
          title: 'Campaign Reach & Engagement',
          metrics: [
            { label: 'Organic Impressions', value: '420K', delta: '+38%' },
            { label: 'Click-Through Rate', value: '4.9%', delta: '+1.4%' },
            { label: 'Saved Posts', value: '18.2K', delta: '+64%' },
          ],
        },
      }),
    ],
  },
  {
    id: 'tpl_webdev',
    slug: 'web-development',
    name: { en: 'Web Development Project', ar: 'مشروع تطوير ويب' },
    description: {
      en: 'Combine live website preview, responsive device mockups, performance benchmarks, and tech stack.',
      ar: 'يجمع بين معاينة الموقع الحية ونماذج الأجهزة ومؤشرات الأداء والتقنيات المستخدمة.',
    },
    categoryId: 'web',
    isSystem: true,
    coverImage: '/images/portfolio/honda-automotive-website.png',
    themeConfig: { ...DEFAULT_THEME_CONFIG },
    blocks: [
      createContentBlock({
        type: 'website_embed',
        content: {
          url: '/demo/honda-configurator',
          title: 'Live Web Experience',
          description: 'Interactive frontend build running inside a sandboxed responsive preview.',
          fallbackImage: '/images/portfolio/honda-automotive-website.png',
          clickToLoad: false,
        },
        settings: { device: 'desktop', height: 560, showBrowserFrame: true, allowFullscreen: true },
      }),
      createContentBlock({
        type: 'project_metrics',
        content: {
          title: 'Lighthouse & Core Web Vitals',
          metrics: [
            { label: 'Performance', value: '99/100', delta: 'LCP 0.9s' },
            { label: 'Accessibility', value: '100/100', delta: 'WCAG AA' },
            { label: 'SEO Score', value: '100/100', delta: 'Structured' },
          ],
        },
      }),
    ],
  },
];
