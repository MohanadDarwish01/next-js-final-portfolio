import { PORTFOLIO_DATA } from '@/features/portfolio/data/portfolio.data';
import {
  createContentBlock,
  DEFAULT_THEME_CONFIG,
  PROJECT_STATUSES,
} from '../schemas/project.contracts';

const PROJECT_ENRICHMENT = {
  'honda-automotive': {
    year: 2025,
    industry: 'Automotive',
    technologies: ['Next.js', 'React', 'Tailwind CSS', 'Framer Motion'],
    hasInteractiveDemo: true,
    demoUrl: '/demo/honda-configurator',
    themeConfig: { ...DEFAULT_THEME_CONFIG, heroLayout: 'editorial' },
    blocks: [
      createContentBlock({
        id: 'blk_honda_1',
        type: 'heading',
        content: { text: '01. Interactive Vehicle Experience', level: 'h2', chapterId: 'overview', isChapter: true },
      }),
      createContentBlock({
        id: 'blk_honda_2',
        type: 'paragraph',
        content: {
          text: 'A multidisciplinary digital flagship combining editorial automotive art direction, real-time trim comparison, financing calculators, and a live interactive configurator embedded directly inside the case study.',
        },
      }),
      createContentBlock({
        id: 'blk_honda_3',
        type: 'website_embed',
        content: {
          url: '/demo/honda-configurator',
          title: 'Honda Trim & Paint Configurator (Live Demo)',
          description: 'Switch between Desktop, Tablet, and Mobile viewports to test the live responsive configurator.',
          fallbackImage: '/images/portfolio/honda-automotive-website.png',
          clickToLoad: false,
        },
        settings: { width: 'full', device: 'desktop', height: 580, showBrowserFrame: true, allowFullscreen: true },
      }),
      createContentBlock({
        id: 'blk_honda_4',
        type: 'heading',
        content: { text: '02. Design & Engineering Architecture', level: 'h2', chapterId: 'architecture', isChapter: true },
      }),
      createContentBlock({
        id: 'blk_honda_5',
        type: 'two_column',
        content: { ratio: '50-50', stackOnMobile: true },
        children: [
          createContentBlock({
            id: 'blk_honda_5a',
            type: 'color_palette',
            content: {
              title: 'Showroom Color System',
              colors: [
                { name: 'Championship Red', hex: '#E11D48', role: 'Performance Trim' },
                { name: 'Electric Lime', hex: '#B6F04A', role: 'Interactive CTA' },
                { name: 'Obsidian Carbon', hex: '#0A0C0A', role: 'Showroom Stage' },
              ],
            },
          }),
          createContentBlock({
            id: 'blk_honda_5b',
            type: 'tech_stack',
            content: {
              title: 'Engineering Stack',
              items: [
                { name: 'Next.js 16', category: 'Frontend', version: '16.4', description: 'App Router & Streaming' },
                { name: 'Framer Motion', category: 'Motion', version: '14.x', description: '60fps trim transitions' },
                { name: 'Tailwind CSS', category: 'Styling', version: '4.3', description: 'Tokenized responsive grid' },
              ],
            },
          }),
        ],
      }),
      createContentBlock({
        id: 'blk_honda_6',
        type: 'code_snippet',
        content: {
          filename: 'hooks/useTrimPricing.js',
          language: 'javascript',
          code: `export function calculateMonthlyLease({ msrp, downPayment, months = 36, apr = 0.039 }) {\n  const principal = Math.max(0, msrp - downPayment);\n  const monthlyRate = apr / 12;\n  return Math.round((principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months)));\n}`,
          showLineNumbers: true,
          theme: 'dark',
        },
      }),
      createContentBlock({
        id: 'blk_honda_7',
        type: 'project_metrics',
        content: {
          title: 'Measured Business & Performance Outcomes',
          metrics: [
            { label: 'Test-Drive Bookings', value: '+46%', delta: 'Quarter-over-quarter' },
            { label: 'Lighthouse Performance', value: '99/100', delta: '0.8s LCP' },
            { label: 'Configurator Completion', value: '78.4%', delta: '+21% vs legacy' },
          ],
        },
      }),
    ],
  },
  'ecommerce-dashboard': {
    year: 2025,
    industry: 'E-Commerce SaaS',
    technologies: ['Next.js', 'React', 'Tailwind CSS', 'PostgreSQL'],
    hasInteractiveDemo: true,
    demoUrl: '/demo/interactive-saas',
    themeConfig: { ...DEFAULT_THEME_CONFIG, typographyPreset: 'technical' },
    blocks: [
      createContentBlock({
        id: 'blk_ecom_1',
        type: 'heading',
        content: { text: '01. Real-Time Merchant Telemetry', level: 'h2', chapterId: 'telemetry', isChapter: true },
      }),
      createContentBlock({
        id: 'blk_ecom_2',
        type: 'website_embed',
        content: {
          url: '/demo/interactive-saas',
          title: 'Merchant Operations Console',
          description: 'Explore live revenue cards, order queues, and responsive sidebar navigation.',
          fallbackImage: '/images/portfolio/ecommerce-dashboard.png',
          clickToLoad: false,
        },
        settings: { width: 'full', device: 'desktop', height: 560, showBrowserFrame: true, allowFullscreen: true },
      }),
      createContentBlock({
        id: 'blk_ecom_3',
        type: 'architecture_diagram',
        content: {
          title: 'Event-Driven Order Pipeline',
          diagramType: 'flowchart',
          code: 'flowchart LR\n  Storefront --> Webhook[Order Webhook]\n  Webhook --> Queue[Event Queue]\n  Queue --> Analytics[Cohort Aggregator]\n  Queue --> Alerts[Inventory Alerts]',
          caption: 'Decoupled ingestion keeps dashboard queries under 40ms p95.',
        },
      }),
      createContentBlock({
        id: 'blk_ecom_4',
        type: 'api_showcase',
        content: {
          method: 'GET',
          endpoint: '/api/v1/merchants/{id}/cohorts',
          description: 'Returns aggregated retention cohorts and net revenue per acquisition channel.',
          auth: 'Bearer JWT (Merchant Scope)',
          responseStatus: '200 OK',
          requestHeaders: 'Authorization: Bearer <token>\nAccept: application/json',
          responseBody: '{\n  "merchantId": "mrc_941",\n  "currency": "USD",\n  "retention30d": 0.684,\n  "netRevenue": 184920.50\n}',
        },
      }),
      createContentBlock({
        id: 'blk_ecom_5',
        type: 'github_repo',
        content: {
          repoUrl: 'https://github.com/example/merchant-telemetry-ui',
          repoName: 'merchant-telemetry-ui',
          description: 'Modular React 19 dashboard primitives with virtualized tables and accessible charts.',
          primaryLanguage: 'JavaScript',
          stars: 428,
          forks: 64,
          lastUpdated: '2025-02-15',
        },
      }),
      createContentBlock({
        id: 'blk_ecom_6',
        type: 'terminal_showcase',
        content: {
          title: 'Local Development & Benchmark CLI',
          commands: [
            'npm run dev -- --turbopack',
            'npm run test:unit -- --coverage',
          ],
          output: '✓ 142 tests passed (94.2% coverage)\n✓ Bundle size: 84.6 kB gzipped',
        },
      }),
    ],
  },
  'ui-design-system': {
    year: 2025,
    industry: 'Design Systems',
    technologies: ['Figma', 'React', 'Design Tokens', 'Tailwind CSS'],
    hasInteractiveDemo: false,
    themeConfig: { ...DEFAULT_THEME_CONFIG, accentColor: '#b6f04a', heroLayout: 'split' },
    blocks: [
      createContentBlock({
        id: 'blk_ds_1',
        type: 'heading',
        content: { text: '01. Token-Driven Architecture', level: 'h2', chapterId: 'tokens', isChapter: true },
      }),
      createContentBlock({
        id: 'blk_ds_2',
        type: 'design_system',
        content: {
          title: 'Multi-Brand & RTL Token Matrix',
          summary: 'Semantic surface, ink, and elevation tokens synced between Figma Variables and CSS Custom Properties.',
          tokens: [
            { name: '--surface-canvas', value: '#0A0C0A', usage: 'Primary dark stage' },
            { name: '--surface-elevated', value: '#121612', usage: 'Cards & inspector panels' },
            { name: '--accent-primary', value: '#B6F04A', usage: 'Interactive focus & CTAs' },
            { name: '--radius-card', value: '1.75rem', usage: 'Editorial card containers' },
          ],
        },
      }),
      createContentBlock({
        id: 'blk_ds_3',
        type: 'color_palette',
        content: {
          title: 'Core Semantic Palette',
          colors: [
            { name: 'Void Obsidian', hex: '#0A0C0A', role: 'Canvas' },
            { name: 'Forest Glass', hex: '#101410', role: 'Card Surface' },
            { name: 'Neon Lime', hex: '#B6F04A', role: 'Primary Accent' },
            { name: 'Mint Mist', hex: '#D9FF7A', role: 'Hover Highlight' },
          ],
        },
      }),
      createContentBlock({
        id: 'blk_ds_4',
        type: 'typography_showcase',
        content: {
          title: 'Bilingual Typography Scale (EN / AR)',
          primaryFont: 'Outfit',
          secondaryFont: 'Beiruti',
          sampleHeadline: 'One system, seamless LTR and RTL rhythm.',
          sampleBody: 'نظام تصميم موحد يدعم اللغتين العربية والإنجليزية بنفس الدقة البصرية.',
        },
      }),
      createContentBlock({
        id: 'blk_ds_5',
        type: 'user_journey',
        content: {
          title: 'Designer-to-Engineer Handoff Flow',
          stages: [
            { stage: 'Token Audit', action: 'Define semantic variables in Figma', emotion: 'Aligned', painPoint: 'Manual hex copying' },
            { stage: 'Code Sync', action: 'Export JSON to CSS variables', emotion: 'Fast', painPoint: 'Drift between themes' },
            { stage: 'RTL QA', action: 'Verify logical properties (ms/me/ps/pe)', emotion: 'Confident', painPoint: 'Mirrored icons' },
          ],
        },
      }),
    ],
  },
  'brand-identity-platform': {
    year: 2024,
    industry: 'Branding & Identity',
    technologies: ['Figma', 'Branding', 'Motion UI'],
    hasInteractiveDemo: false,
    themeConfig: { ...DEFAULT_THEME_CONFIG, accentColor: '#f472b6' },
    blocks: [
      createContentBlock({
        id: 'blk_brand_1',
        type: 'brand_identity',
        content: {
          brandName: 'Kinetix Labs',
          tagline: 'Living identity for frontier software teams.',
          story: 'Created a modular brand portal housing interactive logo lockups, clearspace rules, color tokens, and downloadable press kits.',
          image: '/images/portfolio/brand-identity-platform.png',
        },
      }),
      createContentBlock({
        id: 'blk_brand_2',
        type: 'logo_variations',
        content: {
          title: 'Logo Lockups & Clearspace',
          variations: [
            { name: 'Primary Wordmark', background: '#0A0C0A', foreground: '#FFFFFF', note: 'Default dark surfaces' },
            { name: 'Monogram Badge', background: '#B6F04A', foreground: '#0A0C0A', note: 'App icons & avatars' },
            { name: 'Inverted Light', background: '#F4F4F5', foreground: '#0A0C0A', note: 'Print & documentation' },
          ],
        },
      }),
      createContentBlock({
        id: 'blk_brand_3',
        type: 'before_after',
        content: {
          title: 'Identity Evolution',
          beforeImage: '/images/portfolio/creative-agency-landing-page.png',
          afterImage: '/images/portfolio/brand-identity-platform.png',
          beforeLabel: 'Legacy Static PDF',
          afterLabel: 'Interactive Brand Portal',
        },
      }),
    ],
  },
  'social-media-platform': {
    year: 2024,
    industry: 'Social & Creator Economy',
    technologies: ['React', 'Next.js', 'Motion UI'],
    hasInteractiveDemo: false,
    themeConfig: { ...DEFAULT_THEME_CONFIG, accentColor: '#fb7185' },
    blocks: [
      createContentBlock({
        id: 'blk_soc_1',
        type: 'social_campaign',
        content: {
          campaignName: 'Creator Feed & Launch Campaign',
          platforms: ['Instagram', 'TikTok', 'X / Twitter'],
          posts: [
            { platform: 'Instagram', format: 'Carousel 4:5', headline: 'Threaded Conversations Reimagined', image: '/images/portfolio/social-media-platform.png' },
            { platform: 'X / Twitter', format: 'Launch Thread', headline: 'Zero-latency media publishing', image: '/images/portfolio/blogging-cms-platform.png' },
          ],
        },
      }),
      createContentBlock({
        id: 'blk_soc_2',
        type: 'bento_gallery',
        content: {
          title: 'Campaign Visual Assets',
          items: [
            { url: '/images/portfolio/social-media-platform.png', title: 'Main Feed UI', span: 'wide' },
            { url: '/images/portfolio/real-time-chat-app.png', title: 'DM Threads', span: 'normal' },
            { url: '/images/portfolio/creative-agency-landing-page.png', title: 'Launch Reel', span: 'normal' },
          ],
        },
      }),
    ],
  },
  'travel-booking-portal': {
    year: 2024,
    industry: 'Travel & Photography',
    technologies: ['Next.js', 'Tailwind CSS', 'Figma'],
    hasInteractiveDemo: false,
    themeConfig: { ...DEFAULT_THEME_CONFIG, heroLayout: 'fullbleed', sectionSpacing: 'airy' },
    blocks: [
      createContentBlock({
        id: 'blk_trv_1',
        type: 'image_with_caption',
        content: {
          url: '/images/portfolio/travel-booking-portal.png',
          alt: 'Coastal Destination Editorial',
          caption: 'Full-bleed destination photography paired with transparent flight & stay pricing.',
          aspectRatio: '16/9',
        },
      }),
      createContentBlock({
        id: 'blk_trv_2',
        type: 'masonry_gallery',
        content: {
          title: 'Destination Lookbook & UI Frames',
          columns: 3,
          images: [
            { url: '/images/portfolio/travel-booking-portal.png', alt: 'Destination Search', caption: 'Curated Stays' },
            { url: '/images/portfolio/restaurant-booking-website.png', alt: 'Local Dining', caption: 'Partner Experiences' },
            { url: '/images/portfolio/real-estate-marketplace.png', alt: 'Boutique Villas', caption: 'Map Discovery' },
          ],
        },
      }),
    ],
  },
};

function buildDefaultBlocksForItem(item) {
  return [
    createContentBlock({
      id: `blk_${item.id}_intro`,
      type: 'heading',
      content: { text: '01. Project Overview', level: 'h2', chapterId: 'overview', isChapter: true },
    }),
    createContentBlock({
      id: `blk_${item.id}_desc`,
      type: 'paragraph',
      content: { text: item.description },
    }),
    createContentBlock({
      id: `blk_${item.id}_hero_img`,
      type: 'image_with_caption',
      content: {
        url: item.image,
        alt: item.title,
        caption: `${item.category} — ${item.title}`,
        aspectRatio: '16/10',
      },
    }),
    createContentBlock({
      id: `blk_${item.id}_callout`,
      type: 'callout',
      content: {
        variant: 'accent',
        title: 'Key Focus Areas',
        text: `Crafted with ${(item.tags || []).join(', ')} to deliver a fast, accessible, and cohesive user experience.`,
      },
    }),
  ];
}

export const PROJECTS_MOCK = PORTFOLIO_DATA.en.items.map((enItem, idx) => {
  const arItem = PORTFOLIO_DATA.ar.items[idx] || enItem;
  const enrichment = PROJECT_ENRICHMENT[enItem.id] || {};
  const blocks = enrichment.blocks || buildDefaultBlocksForItem(enItem);
  const themeConfig = enrichment.themeConfig || { ...DEFAULT_THEME_CONFIG };
  const createdAt = new Date(Date.UTC(2024, 6 + (idx % 6), 5 + idx)).toISOString();
  const updatedAt = new Date(Date.UTC(2025, 1, 1 + (idx % 20))).toISOString();

  const publishedRevision = {
    id: `rev_${enItem.id}_pub_1`,
    projectId: enItem.id,
    versionNumber: 1,
    kind: 'published',
    revisionHash: `hash_${enItem.id}_1`,
    title: { en: enItem.title, ar: arItem.title },
    summary: { en: enItem.description, ar: arItem.description },
    categoryLabel: { en: enItem.category, ar: arItem.category },
    themeConfig,
    blocks,
    createdAt,
    updatedAt,
  };

  // Clone for draft so editing draft never mutates publishedRevision
  const draftRevision = {
    ...JSON.parse(JSON.stringify(publishedRevision)),
    id: `rev_${enItem.id}_draft`,
    kind: 'draft',
  };

  return {
    id: enItem.id,
    slug: enItem.slug,
    status: PROJECT_STATUSES.PUBLISHED,
    featured: Boolean(enItem.featured),
    categoryId: enItem.categoryId,
    tags: enItem.tags,
    tagsAr: arItem.tags,
    technologies: enrichment.technologies || ['Next.js', 'React', 'Tailwind CSS'],
    industry: enrichment.industry || enItem.category,
    year: enrichment.year || 2024,
    coverImage: enItem.image,
    hasInteractiveDemo: Boolean(enrichment.hasInteractiveDemo),
    demoUrl: enrichment.demoUrl || null,
    publishedRevision,
    draftRevision,
    createdAt,
    updatedAt,
    publishedAt: updatedAt,
  };
});
