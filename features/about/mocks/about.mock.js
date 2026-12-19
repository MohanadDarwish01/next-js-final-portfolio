export const aboutMock = {
    en: {
        badge: 'Software Engineer & Architect',
        heading: 'Building Tangible Products, Engineered for Scale',
        bio: 'I build high-performance web applications, digital health platforms, and scalable backend architectures. Bridging clean, robust engineering with intuitive, pixel-perfect user experiences.',
        primaryCta: { label: 'Get in touch', href: '#contact' },
        secondaryCta: { label: 'Download Resume', href: '/resume.pdf' },
        portrait: {
            src: '/images/about/about-portrait.png',
            alt: 'Developer portrait',
            tag: '[01 // BIO_PORTRAIT]',
        },
        trustStrip: {
            label: 'Trusted by leading enterprises & products',
            clients: [
                { name: 'Duaya', icon: 'heart-pulse' },
                { name: 'DuayaCare', icon: 'stethoscope' },
                { name: 'Elsafkka', icon: 'handshake' },
                { name: 'El Mawardy Jewelry', icon: 'gem' },
                { name: 'MedSTA', icon: 'activity' },
                { name: 'Legal Care', icon: 'scale' },
            ],
            note: 'All production systems live and operating globally',
        },
        stats: [
            { id: 'projects', value: '30+', label: 'Projects Delivered', visual: 'sparkline' },
            { id: 'users', value: '15K+', label: 'Active Product Users', visual: 'meter' },
            { id: 'satisfaction', value: '99%', label: 'Client Satisfaction Rate', visual: 'ring' },
            { id: 'experience', value: '04+', label: 'Years of Professional Craft', meta: '2022 - Present' },
        ],
        experienceTitle: 'Work Experience Timeline',
        experience: [
            {
                id: 'duaya',
                role: 'Duaya — Full-Stack Developer',
                period: '08/2025 – Present',
                description:
                    'Building core digital health platforms, B2B pharmacy marketplace infrastructure (DuayaCare / Salamtak Card), and scalable backend APIs across production systems.',
            },
            {
                id: 'el-mawardy',
                role: 'El Mawardy Jewelry — Part-Time Remote Support',
                period: '08/2025 – 04/2026',
                description:
                    'Provided ongoing remote technical support, maintenance, and feature updates for web and customer-facing e-commerce workflows.',
            },
        ],
        skillsTitle: 'Skills Matrix',
        skills: [
            {
                id: 'frontend',
                category: 'Frontend',
                items: 'Next.js, React, TypeScript, Tailwind CSS, Framer Motion',
            },
            {
                id: 'backend',
                category: 'Backend',
                items: 'Laravel, PHP, Node.js, PostgreSQL, MySQL, REST APIs',
            },
            {
                id: 'design',
                category: 'Design & UI/UX',
                items: 'Figma, Component Libraries, Design Systems, Prototyping',
            },
            {
                id: 'tooling',
                category: 'Tooling & DevOps',
                items: 'Docker, Git, Vercel, Linux, CI/CD, Testing',
            },
        ],
    },
    ar: {
        badge: 'مهندس برمجيات ومطور أنظمة',
        heading: 'أبني منتجات رقمية ملموسة، مصممة للتوسع',
        bio: 'أقوم بتطوير تطبيقات ويب عالية الأداء، ومنصات صحة رقمية، وبنية خلفية قابلة للتوسع. أجمع بين هندسة البرمجيات النظيفة وتجارب المستخدم الدقيقة.',
        primaryCta: { label: 'تواصل معي', href: '#contact' },
        secondaryCta: { label: 'تحميل السيرة الذاتية', href: '/resume.pdf' },
        portrait: {
            src: '/images/about/about-portrait.png',
            alt: 'صورة شخصية',
            tag: '[01 // BIO_PORTRAIT]',
        },
        trustStrip: {
            label: 'موثوق من قبل شركات ومنتجات رائدة',
            clients: [
                { name: 'Duaya', icon: 'heart-pulse' },
                { name: 'DuayaCare', icon: 'stethoscope' },
                { name: 'Elsafkka', icon: 'handshake' },
                { name: 'El Mawardy Jewelry', icon: 'gem' },
                { name: 'MedSTA', icon: 'activity' },
                { name: 'Legal Care', icon: 'scale' },
            ],
            note: 'جميع الأنظمة تعمل في بيئة الإنتاج',
        },
        stats: [
            { id: 'projects', value: '30+', label: 'مشروع مُنجز', visual: 'sparkline' },
            { id: 'users', value: '15K+', label: 'مستخدم نشط للمنتجات', visual: 'meter' },
            { id: 'satisfaction', value: '99%', label: 'معدل رضا العملاء', visual: 'ring' },
            { id: 'experience', value: '04+', label: 'سنوات من الحرفية المهنية', meta: '2022 - الآن' },
        ],
        experienceTitle: 'الخبرات العملية',
        experience: [
            {
                id: 'duaya',
                role: 'Duaya — مطور Full-Stack',
                period: '08/2025 – الآن',
                description:
                    'تطوير منصات الصحة الرقمية الأساسية، وبنية سوق الصيدليات B2B (DuayaCare / بطاقة سلامتك)، وواجهات برمجة التطبيقات القابلة للتوسع.',
            },
            {
                id: 'el-mawardy',
                role: 'El Mawardy Jewelry — دعم فني عن بُعد (دوام جزئي)',
                period: '08/2025 – 04/2026',
                description:
                    'تقديم الدعم الفني المستمر عن بُعد، والصيانة، وتحديث الميزات لأنظمة الويب والمتجر الإلكتروني.',
            },
        ],
        skillsTitle: 'المهارات التقنية',
        skills: [
            {
                id: 'frontend',
                category: 'الواجهات الأمامية',
                items: 'Next.js, React, TypeScript, Tailwind CSS, Framer Motion',
            },
            {
                id: 'backend',
                category: 'الأنظمة الخلفية',
                items: 'Laravel, PHP, Node.js, PostgreSQL, MySQL, REST APIs',
            },
            {
                id: 'design',
                category: 'التصميم وتجربة المستخدم',
                items: 'Figma, Component Libraries, Design Systems, Prototyping',
            },
            {
                id: 'tooling',
                category: 'الأدوات والنشر',
                items: 'Docker, Git, Vercel, Linux, CI/CD, Testing',
            },
        ],
    },
};
