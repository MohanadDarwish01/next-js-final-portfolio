const project1 = '/images/portfolio/honda-automotive-website.png';
const project2 = '/images/portfolio/school-management-system.png';
const project3 = '/images/portfolio/creative-agency-landing-page.png';
const project4 = '/images/portfolio/ecommerce-dashboard.png';
const project5 = '/images/portfolio/social-media-platform.png';
const project6 = '/images/portfolio/ui-design-system.png';
const project7 = '/images/portfolio/restaurant-booking-website.png';
const project8 = '/images/portfolio/real-estate-marketplace.png';
const project9 = '/images/portfolio/analytics-dashboard.png';
const project10 = '/images/portfolio/saas-marketing-website.png';
const project11 = '/images/portfolio/project-management-tool.png';
const project12 = '/images/portfolio/online-shopping-platform.png';
const project13 = '/images/portfolio/cryptocurrency-tracker.png';
const project14 = '/images/portfolio/travel-booking-portal.png';
const project15 = '/images/portfolio/healthcare-management-website.png';
const project16 = '/images/portfolio/real-time-chat-app.png';
const project17 = '/images/portfolio/personal-finance-dashboard.png';
const project18 = '/images/portfolio/brand-identity-platform.png';
const project19 = '/images/portfolio/blogging-cms-platform.png';
const project20 = '/images/portfolio/fitness-tracking-app.png';

export const PORTFOLIO_DATA = {
  en: {
    eyebrow: 'SELECTED WORK',
    heading: 'Featured',
    headingAccent: 'projects',
    allProjectsLabel: 'ALL PROJECTS',
    allProjectsHref: '/projects',
    archiveBanner: {
      title: 'Explore the complete archive with filters',
      subtitle: 'Browse all 20 projects across web platforms, dashboards, mobile apps, and design systems.',
      ctaLabel: 'BROWSE FULL PORTFOLIO',
      href: '/projects',
    },
    categories: [
      { id: 'all', label: 'All' },
      { id: 'web', label: 'Web Platforms' },
      { id: 'dashboard', label: 'Dashboards' },
      { id: 'mobile', label: 'Mobile Apps' },
      { id: 'design-system', label: 'Systems & Brand' },
    ],
    items: [
      {
        id: 'honda-automotive',
        slug: 'honda-automotive-website',
        featured: true,
        categoryId: 'web',
        category: 'Web Experience',
        title: 'Honda Automotive Website',
        description:
          'Interactive vehicle showcase featuring trim comparisons, financing previews, and test-drive booking.',
        image: project1,
        tags: ['Web UI', 'Interactive', 'Automotive'],
      },
      {
        id: 'school-management',
        slug: 'school-management-system',
        featured: false,
        categoryId: 'dashboard',
        category: 'EdTech System',
        title: 'School Management System',
        description:
          'Unified academic portal managing student attendance, schedules, grading, and parent communication.',
        image: project2,
        tags: ['Dashboard', 'EdTech', 'RBAC UI'],
      },
      {
        id: 'creative-agency',
        slug: 'creative-agency-landing-page',
        featured: false,
        categoryId: 'web',
        category: 'Landing Page',
        title: 'Creative Agency Landing Page',
        description:
          'Bold editorial studio site pairing kinetic typography, case study reels, and high-conversion inquiry flows.',
        image: project3,
        tags: ['Motion UI', 'Editorial', 'Next.js'],
      },
      {
        id: 'ecommerce-dashboard',
        slug: 'ecommerce-dashboard',
        featured: true,
        categoryId: 'dashboard',
        category: 'Admin Dashboard',
        title: 'E-Commerce Admin Dashboard',
        description:
          'Real-time merchant console tracking revenue streams, inventory alerts, order fulfillment, and customer cohorts.',
        image: project4,
        tags: ['SaaS UI', 'Data Viz', 'Commerce'],
      },
      {
        id: 'social-media-platform',
        slug: 'social-media-platform',
        featured: false,
        categoryId: 'web',
        category: 'Social Product',
        title: 'Social Media Platform',
        description:
          'Creator-first social feed experience designed for rich media posts, threaded discussions, and live discovery.',
        image: project5,
        tags: ['Product UI', 'Feed UX', 'Responsive'],
      },
      {
        id: 'ui-design-system',
        slug: 'ui-design-system',
        featured: true,
        categoryId: 'design-system',
        category: 'Design System',
        title: 'Scalable UI Design System',
        description:
          'Token-driven Figma and React component architecture with dark/light modes and full RTL mirroring.',
        image: project6,
        tags: ['Design Tokens', 'Figma', 'RTL Ready'],
      },
      {
        id: 'restaurant-booking',
        slug: 'restaurant-booking-website',
        featured: false,
        categoryId: 'web',
        category: 'Hospitality Web',
        title: 'Restaurant Booking Website',
        description:
          'Fine-dining web experience with interactive table selection, curated seasonal menus, and instant reservations.',
        image: project7,
        tags: ['Booking Flow', 'Web UI', 'Hospitality'],
      },
      {
        id: 'real-estate-marketplace',
        slug: 'real-estate-marketplace',
        featured: true,
        categoryId: 'web',
        category: 'Marketplace',
        title: 'Real Estate Marketplace',
        description:
          'Property discovery platform connecting owners and buyers through map search, filters, and direct offers.',
        image: project8,
        tags: ['Marketplace', 'Map Search', 'Product UI'],
      },
      {
        id: 'analytics-dashboard',
        slug: 'analytics-dashboard',
        featured: false,
        categoryId: 'dashboard',
        category: 'Data Platform',
        title: 'Product Analytics Dashboard',
        description:
          'Executive telemetry workspace turning funnel metrics, retention curves, and live events into clear actions.',
        image: project9,
        tags: ['Analytics', 'Data Viz', 'Enterprise'],
      },
      {
        id: 'saas-marketing',
        slug: 'saas-marketing-website',
        featured: false,
        categoryId: 'web',
        category: 'SaaS Website',
        title: 'SaaS Marketing Website',
        description:
          'Conversion-engineered product site with interactive feature demos, modular pricing tables, and social proof.',
        image: project10,
        tags: ['SaaS', 'Conversion UX', 'Next.js'],
      },
      {
        id: 'project-management',
        slug: 'project-management-tool',
        featured: false,
        categoryId: 'dashboard',
        category: 'Productivity App',
        title: 'Project Management Tool',
        description:
          'Collaborative workspace combining Kanban boards, sprint timelines, workload balancing, and team activity.',
        image: project11,
        tags: ['Kanban UI', 'Workflow', 'SaaS'],
      },
      {
        id: 'online-shopping',
        slug: 'online-shopping-platform',
        featured: false,
        categoryId: 'web',
        category: 'E-Commerce',
        title: 'Online Shopping Platform',
        description:
          'Modern multi-category storefront focused on effortless product filtering, quick previews, and 3-step checkout.',
        image: project12,
        tags: ['Storefront', 'Checkout UX', 'Web App'],
      },
      {
        id: 'cryptocurrency-tracker',
        slug: 'cryptocurrency-tracker',
        featured: false,
        categoryId: 'dashboard',
        category: 'FinTech App',
        title: 'Cryptocurrency Portfolio Tracker',
        description:
          'Dark-mode market terminal monitoring live asset prices, portfolio allocation, watchlists, and price alerts.',
        image: project13,
        tags: ['FinTech', 'Dark UI', 'Live Charts'],
      },
      {
        id: 'travel-booking',
        slug: 'travel-booking-portal',
        featured: false,
        categoryId: 'web',
        category: 'Travel Portal',
        title: 'Travel Booking Portal',
        description:
          'All-in-one trip planner combining flights, hotel stays, curated packages, and transparent price breakdowns.',
        image: project14,
        tags: ['Travel UX', 'Search Flow', 'Web UI'],
      },
      {
        id: 'healthcare-management',
        slug: 'healthcare-management-website',
        featured: true,
        categoryId: 'web',
        category: 'HealthTech',
        title: 'Healthcare Management Platform',
        description:
          'Dual-sided clinic and patient platform streamlining doctor scheduling, digital records, and consultations.',
        image: project15,
        tags: ['HealthTech', 'RTL System', 'Product UI'],
      },
      {
        id: 'real-time-chat',
        slug: 'real-time-chat-app',
        featured: false,
        categoryId: 'mobile',
        category: 'Communication',
        title: 'Real-Time Chat Application',
        description:
          'Fast messaging interface supporting team channels, voice notes, file sharing, and instant read states.',
        image: project16,
        tags: ['Messaging UI', 'Real-Time', 'Mobile & Web'],
      },
      {
        id: 'personal-finance',
        slug: 'personal-finance-dashboard',
        featured: false,
        categoryId: 'dashboard',
        category: 'FinTech Dashboard',
        title: 'Personal Finance Dashboard',
        description:
          'Smart budgeting hub visualizing monthly cash flow, savings goals, recurring subscriptions, and card limits.',
        image: project17,
        tags: ['FinTech', 'Budgeting', 'Data Viz'],
      },
      {
        id: 'brand-identity-platform',
        slug: 'brand-identity-platform',
        featured: false,
        categoryId: 'design-system',
        category: 'Brand System',
        title: 'Brand Identity Platform',
        description:
          'Living digital brand portal housing logos, typography scales, color tokens, and downloadable media kits.',
        image: project18,
        tags: ['Branding', 'Guidelines', 'Identity'],
      },
      {
        id: 'blogging-cms',
        slug: 'blogging-cms-platform',
        featured: false,
        categoryId: 'web',
        category: 'Publishing CMS',
        title: 'Blogging & Publishing CMS',
        description:
          'Distraction-free editorial publishing suite with rich block formatting, SEO previews, and subscriber analytics.',
        image: project19,
        tags: ['Editorial', 'CMS UI', 'Web App'],
      },
      {
        id: 'fitness-tracking',
        slug: 'fitness-tracking-app',
        featured: true,
        categoryId: 'mobile',
        category: 'Mobile App',
        title: 'Fitness Tracking App',
        description:
          'Motivating workout companion tracking daily rings, training plans, nutrition logs, and recovery metrics.',
        image: project20,
        tags: ['Mobile UI', 'Health & Fit', 'Motion'],
      },
    ],
  },
  ar: {
    eyebrow: 'أعمال مختارة',
    heading: 'أبرز',
    headingAccent: 'المشاريع',
    allProjectsLabel: 'جميع المشاريع',
    allProjectsHref: '/projects',
    archiveBanner: {
      title: 'استكشف الأرشيف الكامل مع فلاتر التخصص',
      subtitle: 'تصفّح جميع المشاريع الـ 20 عبر منصات الويب، لوحات التحكم، تطبيقات الموبايل، وأنظمة التصميم.',
      ctaLabel: 'تصفّح معرض الأعمال',
      href: '/projects',
    },
    categories: [
      { id: 'all', label: 'الكل' },
      { id: 'web', label: 'منصات ويب' },
      { id: 'dashboard', label: 'لوحات تحكم' },
      { id: 'mobile', label: 'تطبيقات موبايل' },
      { id: 'design-system', label: 'أنظمة وهوية' },
    ],
    items: [
      {
        id: 'honda-automotive',
        slug: 'honda-automotive-website',
        featured: true,
        categoryId: 'web',
        category: 'تجربة ويب',
        title: 'موقع هوندا للسيارات',
        description:
          'منصة تفاعلية لاستعراض الموديلات ومقارنة الفئات وحساب التمويل وحجز تجارب القيادة بسهولة.',
        image: project1,
        tags: ['واجهة ويب', 'تفاعلي', 'سيارات'],
      },
      {
        id: 'school-management',
        slug: 'school-management-system',
        featured: false,
        categoryId: 'dashboard',
        category: 'نظام تعليمي',
        title: 'نظام إدارة المدارس',
        description:
          'بوابة تعليمية متكاملة لإدارة الحضور والجداول والدرجات والتواصل المباشر مع أولياء الأمور.',
        image: project2,
        tags: ['لوحة تحكم', 'تعليم', 'إدارة صلاحيات'],
      },
      {
        id: 'creative-agency',
        slug: 'creative-agency-landing-page',
        featured: false,
        categoryId: 'web',
        category: 'صفحة هبوط',
        title: 'موقع وكالة إبداعية',
        description:
          'واجهة جريئة لوكالة تصميم تجمع بين التايبوغرافي المتحرك وعرض الأعمال وتدفق طلب الخدمات.',
        image: project3,
        tags: ['حركة وتفاعل', 'تحريري', 'Next.js'],
      },
      {
        id: 'ecommerce-dashboard',
        slug: 'ecommerce-dashboard',
        featured: true,
        categoryId: 'dashboard',
        category: 'لوحة إدارة',
        title: 'لوحة تحكم التجارة الإلكترونية',
        description:
          'لوحة إدارة فورية لمتابعة المبيعات وتنبيهات المخزون وحالات الطلبات وتحليل سلوك العملاء.',
        image: project4,
        tags: ['واجهة SaaS', 'تحليل بيانات', 'تجارة'],
      },
      {
        id: 'social-media-platform',
        slug: 'social-media-platform',
        featured: false,
        categoryId: 'web',
        category: 'منصة اجتماعية',
        title: 'منصة تواصل اجتماعي',
        description:
          'تجربة تصفح ومشاركة محتوى مصممة لصنّاع المحتوى مع نقاشات مترابطة واستكشاف فوري.',
        image: project5,
        tags: ['تصميم منتج', 'تجربة خلاصة', 'متجاوب'],
      },
      {
        id: 'ui-design-system',
        slug: 'ui-design-system',
        featured: true,
        categoryId: 'design-system',
        category: 'نظام تصميم',
        title: 'نظام تصميم واجهات متكامل',
        description:
          'مكتبة مكونات مبنية على رموز تصميمية في Figma و React مع دعم الوضع الداكن وعكس RTL.',
        image: project6,
        tags: ['Design Tokens', 'Figma', 'دعم RTL'],
      },
      {
        id: 'restaurant-booking',
        slug: 'restaurant-booking-website',
        featured: false,
        categoryId: 'web',
        category: 'ضيافة ومطاعم',
        title: 'موقع حجز المطاعم',
        description:
          'تجربة حجز راقية تتيح اختيار الطاولة واستعراض القوائم الموسمية وتأكيد الحجز في لحظات.',
        image: project7,
        tags: ['تدفق حجز', 'واجهة ويب', 'ضيافة'],
      },
      {
        id: 'real-estate-marketplace',
        slug: 'real-estate-marketplace',
        featured: true,
        categoryId: 'web',
        category: 'سوق عقاري',
        title: 'منصة السوق العقاري',
        description:
          'منصة عقارية تربط المُلّاك بالمشترين عبر البحث بالخريطة والفلاتر المتقدمة وتقديم العروض.',
        image: project8,
        tags: ['سوق إلكتروني', 'بحث خريطة', 'تصميم منتج'],
      },
      {
        id: 'analytics-dashboard',
        slug: 'analytics-dashboard',
        featured: false,
        categoryId: 'dashboard',
        category: 'منصة بيانات',
        title: 'لوحة تحليلات الأداء',
        description:
          'مساحة تحليلية تحوّل مؤشرات التحويل ومعدلات الاحتفاظ والبيانات الحية إلى قرارات واضحة.',
        image: project9,
        tags: ['تحليلات', 'رسوم بيانية', 'مؤسسات'],
      },
      {
        id: 'saas-marketing',
        slug: 'saas-marketing-website',
        featured: false,
        categoryId: 'web',
        category: 'موقع SaaS',
        title: 'موقع تسويقي لمنتج SaaS',
        description:
          'موقع منتج مصمم لرفع التحويل مع عروض تفاعلية للمزايا وجداول تسعير مرنة وآراء العملاء.',
        image: project10,
        tags: ['SaaS', 'تحسين التحويل', 'Next.js'],
      },
      {
        id: 'project-management',
        slug: 'project-management-tool',
        featured: false,
        categoryId: 'dashboard',
        category: 'إنتاجية وفرق',
        title: 'أداة إدارة المشاريع',
        description:
          'مساحة عمل تعاونية تجمع لوحات كانبان والجداول الزمنية وتوزيع المهام ونشاط الفريق.',
        image: project11,
        tags: ['لوحات كانبان', 'سير عمل', 'SaaS'],
      },
      {
        id: 'online-shopping',
        slug: 'online-shopping-platform',
        featured: false,
        categoryId: 'web',
        category: 'تجارة إلكترونية',
        title: 'منصة التسوق الإلكتروني',
        description:
          'متجر إلكتروني حديث يركز على الفلترة السلسة والمعاينة السريعة وإتمام الشراء في 3 خطوات.',
        image: project12,
        tags: ['متجر ويب', 'تجربة الدفع', 'تطبيق ويب'],
      },
      {
        id: 'cryptocurrency-tracker',
        slug: 'cryptocurrency-tracker',
        featured: false,
        categoryId: 'dashboard',
        category: 'تكنولوجيا مالية',
        title: 'متتبع العملات الرقمية',
        description:
          'منصة داكنة لمتابعة أسعار الأصول الفورية وتوزيع المحفظة وقوائم المراقبة وتنبيهات الأسعار.',
        image: project13,
        tags: ['FinTech', 'واجهة داكنة', 'رسوم فورية'],
      },
      {
        id: 'travel-booking',
        slug: 'travel-booking-portal',
        featured: false,
        categoryId: 'web',
        category: 'سفر وسياحة',
        title: 'بوابة حجز السفر والرحلات',
        description:
          'منصة تخطيط رحلات متكاملة تجمع الطيران والفنادق والباقات السياحية بتفاصيل أسعار شفافة.',
        image: project14,
        tags: ['تجربة سفر', 'تدفق بحث', 'واجهة ويب'],
      },
      {
        id: 'healthcare-management',
        slug: 'healthcare-management-website',
        featured: true,
        categoryId: 'web',
        category: 'رعاية صحية',
        title: 'منصة إدارة الرعاية الصحية',
        description:
          'منصة ثنائية للعيادات والمرضى لتسهيل حجز المواعيد والملفات الطبية الرقمية والاستشارات.',
        image: project15,
        tags: ['HealthTech', 'نظام RTL', 'تصميم منتج'],
      },
      {
        id: 'real-time-chat',
        slug: 'real-time-chat-app',
        featured: false,
        categoryId: 'mobile',
        category: 'تواصل فوري',
        title: 'تطبيق محادثات فورية',
        description:
          'واجهة مراسلة سريعة تدعم قنوات الفرق والرسائل الصوتية ومشاركة الملفات وحالات القراءة.',
        image: project16,
        tags: ['واجهة شات', 'وقت حقيقي', 'ويب وموبايل'],
      },
      {
        id: 'personal-finance',
        slug: 'personal-finance-dashboard',
        featured: false,
        categoryId: 'dashboard',
        category: 'إدارة مالية',
        title: 'لوحة المالية الشخصية',
        description:
          'مركز ذكي لإدارة الميزانية يعرض التدفقات الشهرية وأهداف الادخار والاشتراكات وحدود البطاقات.',
        image: project17,
        tags: ['FinTech', 'ميزانية', 'تحليل بيانات'],
      },
      {
        id: 'brand-identity-platform',
        slug: 'brand-identity-platform',
        featured: false,
        categoryId: 'design-system',
        category: 'هوية بصرية',
        title: 'منصة الهوية البصرية',
        description:
          'بوابة رقمية حية للعلامة التجارية تضم الشعارات ومقاييس الخطوط والألوان وحزم الميديا.',
        image: project18,
        tags: ['هوية بصرية', 'إرشادات', 'علامة تجارية'],
      },
      {
        id: 'blogging-cms',
        slug: 'blogging-cms-platform',
        featured: false,
        categoryId: 'web',
        category: 'نشر ومحتوى',
        title: 'منصة التدوين وإدارة المحتوى',
        description:
          'محرر نشر نظيف خالٍ من التشتيت مع تنسيق مرن للفقرات ومعاينة SEO وتحليلات القرّاء.',
        image: project19,
        tags: ['تحريري', 'واجهة CMS', 'تطبيق ويب'],
      },
      {
        id: 'fitness-tracking',
        slug: 'fitness-tracking-app',
        featured: true,
        categoryId: 'mobile',
        category: 'تطبيق موبايل',
        title: 'تطبيق تتبع اللياقة البدنية',
        description:
          'رفيق تمارين محفّز لمتابعة الأهداف اليومية وخطط التدريب والتغذية ومؤشرات التعافي.',
        image: project20,
        tags: ['واجهة موبايل', 'لياقة وصحة', 'حركة'],
      },
    ],
  },
};