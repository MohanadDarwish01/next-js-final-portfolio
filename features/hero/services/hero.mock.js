const SHARED_HERO_META = {
  primaryCtaHref: '#portfolio',
  secondaryCtaHref: '#contact',
  socials: [
    { id: 'github', type: 'github', href: 'https://github.com/your-username' },
    { id: 'linkedin', type: 'linkedin', href: 'https://linkedin.com/in/your-username' },
    { id: 'facebook', type: 'facebook', href: 'https://facebook.com/your-username' },
    { id: 'instagram', type: 'instagram', href: 'https://instagram.com/your-username' },
    { id: 'whatsapp', type: 'whatsapp', href: 'https://wa.me/201000000000' },
    { id: 'tiktok', type: 'tiktok', href: 'https://tiktok.com/@your-username' },
  ],
};

export const HERO_MOCK_BY_LANG = {
  en: {
    ...SHARED_HERO_META,
    availability: 'Available for freelance',
    typewriterPrefix: "Hi, I'm",
    typewriterWords: [
      'Mohanad',
      'a Full Stack Developer',
      'a Next.js Developer',
      'a UI/UX Designer',
    ],
    primaryCtaLabel: 'EXPLORE MY WORK',
    secondaryCtaLabel: "LET'S CONNECT",
    intro: {
      topPrefix: 'Meet',
      topHighlight: 'The',
      mainWord: 'Creative',
      bottomAccent: 'Mind',
      verticalList: [
        { label: 'BRANDING', level: 'faint' },
        { label: 'UI / UX DESIGN', level: 'muted' },
        { label: 'FRONTEND DEV', level: 'active' },
        { label: 'GRAPHIC DESIGN', level: 'muted' },
        { label: 'CREATIVE MOTION', level: 'faint' },
      ],
    },
  },
  ar: {
    ...SHARED_HERO_META,
    availability: 'متاح للعمل الحر',
    typewriterPrefix: 'مرحبًا، أنا',
    typewriterWords: [
      'مهند',
      'مطور Full Stack',
      'مطور Next.js',
      'مصمم واجهات حديثة',
    ],
    primaryCtaLabel: 'استكشف أعمالي',
    secondaryCtaLabel: 'تواصل معي',
    intro: {
      topPrefix: 'اكتشف',
      topHighlight: 'العقل',
      mainWord: 'الإبداعي',
      bottomAccent: 'هنا',
      verticalList: [
        { label: 'الهوية البصرية', level: 'faint' },
        { label: 'تصميم UI / UX', level: 'muted' },
        { label: 'تطوير الواجهات', level: 'active' },
        { label: 'التصميم الجرافيكي', level: 'muted' },
        { label: 'الحركة التفاعلية', level: 'faint' },
      ],
    },
  },
};


export const HERO_VARIANTS = {
  mobile: {
    key: 'mobile',
    folder: '/frames/hero/mobile',
    frameCount: 120, // تقدر تقلل الفريمات على الموبايل لسرعة التحميل (مثلاً fps=12)
    scrollDistance: '+=1800',
    overlayStart: 0.72,
  },
  tablet: {
    key: 'tablet',
    folder: '/frames/hero/tablet',
    frameCount: 150,
    scrollDistance: '+=2400',
    overlayStart: 0.72,
  },
  laptop: {
    key: 'laptop',
    folder: '/frames/hero/laptop',
    frameCount: 150,
    scrollDistance: '+=3200',
    overlayStart: 0.75,
  },
  desktop: {
    key: 'desktop',
    folder: '/frames/hero/desktop',
    frameCount: 150,
    scrollDistance: '+=3800',
    overlayStart: 0.75,
  },
};

export function getHeroFramePath(folder, index) {
  return `${folder}/frame_${String(index).padStart(4, '0')}.webp`;
}






