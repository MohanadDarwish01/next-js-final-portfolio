'use client';

import { useTranslation } from 'react-i18next';

const DICT = {
  en: {
    brand: 'Studio CMS',
    tenantConsole: 'Tenant Workspace',
    superAdminConsole: 'Super Admin',
    nav: {
      overview: 'Overview',
      projects: 'Projects',
      pulse: 'Pulse & News',
      reviews: 'Reviews',
      inquiries: 'Inquiries',
      servicesAbout: 'Services & About',
      settings: 'Settings',
      superAdmin: 'Super Admin',
    },
    actions: {
      signOut: 'Sign Out',
      signingOut: 'Signing out...',
      exitImpersonation: 'Exit Impersonation',
      switchLang: 'العربية',
    },
    impersonationBanner: 'Impersonating tenant workspace',
    login: {
      badge: 'STUDIO CMS ACCESS',
      title: 'Sign in to your Studio',
      subtitle: 'Manage your bilingual portfolio, case studies, inquiries, and analytics.',
      email: 'Email address',
      password: 'Password',
      submit: 'Sign In',
      submitting: 'Authenticating...',
    },
    overview: {
      title: 'Studio Overview',
      subtitle: 'Live tenant metrics, telemetry, and recent audit activity.',
      monthlyViews: 'Monthly Views',
      publishedProjects: 'Published Projects',
      homeSwiper: 'Home Swiper',
      projects: 'Projects',
      published: 'published',
      services: 'Services',
      news: 'Pulse Posts',
      unreadMessages: 'Unread Inquiries',
      totalViews: 'Total Views',
      cvDownloads: 'CV Downloads',
      trafficTitle: 'Portfolio Traffic & CV Activity',
      topReferrals: 'Top Referral Sources',
      liveControls: 'Live Portfolio Controls',
      availabilityLabel: 'Available for Freelance',
      availabilityDesc: 'Controls the glowing availability badge across Hero, Stats, and About.',
      cvUploadLabel: 'Quick CV PDF Upload',
      cvUploaded: 'Private CV active',
      cvMissing: 'No CV uploaded yet',
      uploadCv: 'Upload PDF',
      recentActivity: 'Recent Activity',
      noData: 'No data recorded in this period yet.',
      retry: 'Retry',
    },
  },
  ar: {
    brand: 'لوحة الاستوديو',
    tenantConsole: 'مساحة العمل',
    superAdminConsole: 'الإدارة العليا',
    nav: {
      overview: 'نظرة عامة',
      projects: 'المشاريع',
      pulse: 'الأخبار والنبض',
      reviews: 'التقييمات',
      inquiries: 'الرسائل',
      servicesAbout: 'الخدمات وعني',
      settings: 'الإعدادات',
      superAdmin: 'إدارة المنصة',
    },
    actions: {
      signOut: 'تسجيل الخروج',
      signingOut: 'جارٍ الخروج...',
      exitImpersonation: 'إنهاء الانتحال',
      switchLang: 'English',
    },
    impersonationBanner: 'أنت تتصفح بوضع انتحال مساحة العميل',
    login: {
      badge: 'دخول لوحة التحكم',
      title: 'تسجيل الدخول للاستوديو',
      subtitle: 'إدارة معرض الأعمال ثنائي اللغة والمشاريع والرسائل والتحليلات.',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      submit: 'دخول',
      submitting: 'جارٍ التحقق...',
    },
    overview: {
      title: 'نظرة عامة على الاستوديو',
      subtitle: 'مؤشرات الأداء الحية والتحليلات وأحدث سجلات النشاط.',
      monthlyViews: 'المشاهدات الشهرية',
      publishedProjects: 'المشاريع المنشورة',
      homeSwiper: 'سلايدر الرئيسية',
      projects: 'المشاريع',
      published: 'منشور',
      services: 'الخدمات',
      news: 'منشورات النبض',
      unreadMessages: 'رسائل غير مقروءة',
      totalViews: 'إجمالي المشاهدات',
      cvDownloads: 'تحميلات السيرة',
      trafficTitle: 'حركة الزيارات وتحميلات السيرة الذاتية',
      topReferrals: 'أبرز مصادر الزيارات',
      liveControls: 'تحكم مباشر بالمعرض',
      availabilityLabel: 'متاح للعمل الحر',
      availabilityDesc: 'يتحكم في شارة التوفر عبر قسم الهيرو والإحصائيات ونبذة عني.',
      cvUploadLabel: 'رفع سريع للسيرة الذاتية PDF',
      cvUploaded: 'السيرة الذاتية مرفوعة',
      cvMissing: 'لم يتم رفع سيرة ذاتية بعد',
      uploadCv: 'رفع PDF',
      recentActivity: 'أحدث النشاطات',
      noData: 'لا توجد بيانات مسجلة في هذه الفترة بعد.',
      retry: 'إعادة المحاولة',
    },
  },
};

export function useDashboardLocale() {
  const { i18n } = useTranslation();
  const raw = i18n.resolvedLanguage || i18n.language || 'en';
  const lang = raw.startsWith('ar') ? 'ar' : 'en';

  const toggleLang = () => {
    i18n.changeLanguage(lang === 'ar' ? 'en' : 'ar');
  };

  return {
    lang,
    isRtl: lang === 'ar',
    t: DICT[lang] || DICT.en,
    toggleLang,
  };
}
