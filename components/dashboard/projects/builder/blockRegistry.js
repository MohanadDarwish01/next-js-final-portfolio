/**
 * Project Builder Block Registry — Phase 6B Foundation
 *
 * Verified backend envelope constraints (UpsertProjectRequest.php):
 * - Max 60 blocks per project
 * - Max 20 mediaIds per block (integer >= 1)
 * - layout.width: 'full' | 'contained'
 * - layout.align: 'start' | 'center' | 'end'
 * - layout.ratio: '16/9' | '4/5' | '1/1' | 'auto'
 * - layout.gap: 'sm' | 'md' | 'lg'
 * - layout.bgColor: nullable hex matching /^#[0-9a-fA-F]{3,8}$/
 * - embedUrl: nullable HTTPS only, allowlisted hosts
 * - content.{en,ar}: no raw HTML/SVG/script markup
 *
 * NOTE: The backend does NOT enforce per-block-type content schemas.
 * `defaultContent` and `fields` below are frontend conventions only.
 */

export const BUILDER_LIMITS = {
  maxBlocks: 60,
  maxMediaPerBlock: 20,
  maxChapters: 25,
  maxFileSizeBytes: 5 * 1024 * 1024, // 5 MB
  allowedImageMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  allowedEmbedHosts: [
    'youtube.com',
    'www.youtube.com',
    'youtu.be',
    'vimeo.com',
    'player.vimeo.com',
    'figma.com',
    'www.figma.com',
  ],
};

export const LAYOUT_ENUMS = {
  width: ['full', 'contained'],
  align: ['start', 'center', 'end'],
  ratio: ['16/9', '4/5', '1/1', 'auto'],
  gap: ['sm', 'md', 'lg'],
};

export const DEFAULT_BLOCK_LAYOUT = {
  width: 'contained',
  align: 'center',
  ratio: '16/9',
  gap: 'md',
  bgColor: null,
};

/**
 * 10 verified backend-persistable block types.
 */
export const SUPPORTED_BLOCK_REGISTRY = {
  full_image: {
    type: 'full_image',
    category: 'media',
    compatibility: 'supported',
    label: { en: 'Full Image', ar: 'صورة كاملة' },
    media: { required: false, min: 0, max: 1 },
    supportsEmbed: false,
    supportedLayout: ['width', 'align', 'ratio', 'gap', 'bgColor'],
    defaultLayout: { width: 'full', align: 'center', ratio: '16/9', gap: 'md', bgColor: null },
    defaultContent: {
      en: { caption: '', alt: '' },
      ar: { caption: '', alt: '' },
    },
    fields: [
      { key: 'caption', kind: 'text', maxLength: 300 },
      { key: 'alt', kind: 'text', maxLength: 200 },
    ],
  },
  split_media_text: {
    type: 'split_media_text',
    category: 'media',
    compatibility: 'supported',
    label: { en: 'Split Media & Text', ar: 'صورة ونص متجاوران' },
    media: { required: false, min: 0, max: 1 },
    supportsEmbed: false,
    supportedLayout: ['width', 'align', 'ratio', 'gap', 'bgColor'],
    defaultLayout: { width: 'contained', align: 'start', ratio: '4/5', gap: 'lg', bgColor: null },
    defaultContent: {
      en: { heading: '', body: '' },
      ar: { heading: '', body: '' },
    },
    fields: [
      { key: 'heading', kind: 'text', maxLength: 160 },
      { key: 'body', kind: 'textarea', maxLength: 3000 },
    ],
  },
  image_grid: {
    type: 'image_grid',
    category: 'media',
    compatibility: 'supported',
    label: { en: 'Image Grid', ar: 'شبكة صور' },
    media: { required: false, min: 0, max: 20 },
    supportsEmbed: false,
    supportedLayout: ['width', 'align', 'ratio', 'gap', 'bgColor'],
    defaultLayout: { width: 'contained', align: 'center', ratio: '1/1', gap: 'md', bgColor: null },
    defaultContent: {
      en: { heading: '', caption: '' },
      ar: { heading: '', caption: '' },
    },
    fields: [
      { key: 'heading', kind: 'text', maxLength: 160 },
      { key: 'caption', kind: 'text', maxLength: 300 },
    ],
  },
  carousel: {
    type: 'carousel',
    category: 'media',
    compatibility: 'supported',
    label: { en: 'Carousel', ar: 'سلايدر صور' },
    media: { required: false, min: 0, max: 20 },
    supportsEmbed: false,
    supportedLayout: ['width', 'align', 'ratio', 'gap', 'bgColor'],
    defaultLayout: { width: 'full', align: 'center', ratio: '16/9', gap: 'md', bgColor: null },
    defaultContent: {
      en: { heading: '', caption: '' },
      ar: { heading: '', caption: '' },
    },
    fields: [
      { key: 'heading', kind: 'text', maxLength: 160 },
      { key: 'caption', kind: 'text', maxLength: 300 },
    ],
  },
  heading_text: {
    type: 'heading_text',
    category: 'editorial',
    compatibility: 'supported',
    label: { en: 'Heading & Text', ar: 'عنوان ونص' },
    media: { required: false, min: 0, max: 0 },
    supportsEmbed: false,
    supportedLayout: ['width', 'align', 'gap', 'bgColor'],
    defaultLayout: { width: 'contained', align: 'start', ratio: 'auto', gap: 'md', bgColor: null },
    defaultContent: {
      en: { eyebrow: '', heading: '', body: '' },
      ar: { eyebrow: '', heading: '', body: '' },
    },
    fields: [
      { key: 'eyebrow', kind: 'text', maxLength: 80 },
      { key: 'heading', kind: 'text', maxLength: 160 },
      { key: 'body', kind: 'textarea', maxLength: 5000 },
    ],
  },
  video_embed: {
    type: 'video_embed',
    category: 'interactive',
    compatibility: 'supported',
    label: { en: 'Video Embed', ar: 'فيديو مضمّن' },
    media: { required: false, min: 0, max: 0 },
    supportsEmbed: true,
    supportedLayout: ['width', 'align', 'ratio', 'gap', 'bgColor'],
    defaultLayout: { width: 'contained', align: 'center', ratio: '16/9', gap: 'md', bgColor: null },
    defaultContent: {
      en: { title: '', caption: '' },
      ar: { title: '', caption: '' },
    },
    fields: [
      { key: 'title', kind: 'text', maxLength: 160 },
      { key: 'caption', kind: 'text', maxLength: 300 },
    ],
  },
  prototype_embed: {
    type: 'prototype_embed',
    category: 'interactive',
    compatibility: 'supported',
    label: { en: 'Prototype Embed', ar: 'نموذج تفاعلي (Figma)' },
    media: { required: false, min: 0, max: 0 },
    supportsEmbed: true,
    supportedLayout: ['width', 'align', 'ratio', 'gap', 'bgColor'],
    defaultLayout: { width: 'contained', align: 'center', ratio: '16/9', gap: 'md', bgColor: null },
    defaultContent: {
      en: { title: '', caption: '' },
      ar: { title: '', caption: '' },
    },
    fields: [
      { key: 'title', kind: 'text', maxLength: 160 },
      { key: 'caption', kind: 'text', maxLength: 300 },
    ],
  },
  color_palette: {
    type: 'color_palette',
    category: 'editorial',
    compatibility: 'supported',
    label: { en: 'Color Palette', ar: 'لوحة الألوان' },
    media: { required: false, min: 0, max: 0 },
    supportsEmbed: false,
    supportedLayout: ['width', 'align', 'gap', 'bgColor'],
    defaultLayout: { width: 'contained', align: 'start', ratio: 'auto', gap: 'md', bgColor: null },
    defaultContent: {
      en: { heading: '', swatches: [] },
      ar: { heading: '', swatches: [] },
    },
    fields: [
      { key: 'heading', kind: 'text', maxLength: 160 },
      { key: 'swatches', kind: 'hex_list' },
    ],
  },
  metrics_strip: {
    type: 'metrics_strip',
    category: 'editorial',
    compatibility: 'supported',
    label: { en: 'Metrics Strip', ar: 'شريط المؤشرات' },
    media: { required: false, min: 0, max: 0 },
    supportsEmbed: false,
    supportedLayout: ['width', 'align', 'gap', 'bgColor'],
    defaultLayout: { width: 'contained', align: 'center', ratio: 'auto', gap: 'md', bgColor: null },
    defaultContent: {
      en: { heading: '', items: [] },
      ar: { heading: '', items: [] },
    },
    fields: [
      { key: 'heading', kind: 'text', maxLength: 160 },
      { key: 'items', kind: 'metric_list' },
    ],
  },
  divider: {
    type: 'divider',
    category: 'editorial',
    compatibility: 'supported',
    label: { en: 'Divider', ar: 'فاصل' },
    media: { required: false, min: 0, max: 0 },
    supportsEmbed: false,
    supportedLayout: ['width', 'gap', 'bgColor'],
    defaultLayout: { width: 'contained', align: 'center', ratio: 'auto', gap: 'md', bgColor: null },
    defaultContent: {
      en: {},
      ar: {},
    },
    fields: [],
  },
};

export const SUPPORTED_BLOCK_TYPES = Object.keys(SUPPORTED_BLOCK_REGISTRY);

/**
 * 19 Public Website blocks preserved as future compatibility targets.
 * Not insertable as persistent blocks until backend contracts are approved.
 */
export const PUBLIC_ROADMAP_BLOCKS = [
  { type: 'hero', status: 'requires_mapping', backendCounterpart: 'top-level fields', label: { en: 'Hero', ar: 'الواجهة الرئيسية' } },
  { type: 'next_project', status: 'requires_mapping', backendCounterpart: 'showProject next', label: { en: 'Next Project', ar: 'المشروع التالي' } },
  { type: 'meta_metrics', status: 'requires_mapping', backendCounterpart: 'metrics_strip', label: { en: 'Meta & Metrics', ar: 'البيانات والمؤشرات' } },
  { type: 'narrative', status: 'requires_mapping', backendCounterpart: 'heading_text / chapters', label: { en: 'Narrative', ar: 'السرد القصصي' } },
  { type: 'gallery', status: 'requires_mapping', backendCounterpart: 'image_grid / full_image', label: { en: 'Gallery', ar: 'المعرض' } },
  { type: 'scroll_carousel', status: 'requires_mapping', backendCounterpart: 'carousel', label: { en: 'Scroll Carousel', ar: 'سلايدر التمرير' } },
  { type: 'color_palette', status: 'partial', backendCounterpart: 'color_palette', label: { en: 'Color Palette (Extended)', ar: 'لوحة الألوان (موسعة)' } },
  { type: 'video_walkthrough', status: 'requires_extension', backendCounterpart: 'video_embed (no MP4)', label: { en: 'Video Walkthrough', ar: 'جولة فيديو' } },
  { type: 'live_preview', status: 'requires_extension', backendCounterpart: 'prototype_embed (host limit)', label: { en: 'Live Preview', ar: 'معاينة حية' } },
  { type: 'testimonial', status: 'requires_extension', backendCounterpart: 'top-level quote only', label: { en: 'Testimonial', ar: 'آراء العملاء' } },
  { type: 'tech_stack', status: 'requires_extension', backendCounterpart: 'flat tags only', label: { en: 'Tech Stack', ar: 'التقنيات' } },
  { type: 'cta_banner', status: 'requires_extension', backendCounterpart: null, label: { en: 'CTA Banner', ar: 'شريط الدعوة' } },
  { type: 'logo_showcase', status: 'requires_extension', backendCounterpart: null, label: { en: 'Logo Showcase (SVG)', ar: 'عرض الشعار' } },
  { type: 'social_campaign', status: 'requires_extension', backendCounterpart: null, label: { en: 'Social Campaign', ar: 'حملة تواصل' } },
  { type: 'typography_specimen', status: 'requires_extension', backendCounterpart: null, label: { en: 'Typography Specimen', ar: 'نموذج الخطوط' } },
  { type: 'before_after', status: 'requires_extension', backendCounterpart: null, label: { en: 'Before / After', ar: 'قبل وبعد' } },
  { type: 'device_mockup', status: 'requires_extension', backendCounterpart: null, label: { en: 'Device Mockup', ar: 'نموذج أجهزة' } },
  { type: 'features', status: 'requires_extension', backendCounterpart: null, label: { en: 'Features', ar: 'المميزات' } },
  { type: 'process', status: 'requires_extension', backendCounterpart: null, label: { en: 'Process Timeline', ar: 'مراحل العمل' } },
];

export function isSupportedBlockType(type) {
  return typeof type === 'string' && Object.prototype.hasOwnProperty.call(SUPPORTED_BLOCK_REGISTRY, type);
}

export function getBlockDefinition(type) {
  return isSupportedBlockType(type) ? SUPPORTED_BLOCK_REGISTRY[type] : null;
}

let blockIdCounter = 0;

export function createBlockId() {
  blockIdCounter = (blockIdCounter + 1) % 100000;
  const rand = Math.random().toString(36).slice(2, 8);
  return `blk_${Date.now().toString(36)}_${blockIdCounter.toString(36)}_${rand}`;
}

export function createEmptyBlock(type, order = 0) {
  const def = getBlockDefinition(type);
  if (!def) {
    throw new Error(`Unsupported block type: ${type}`);
  }
  return {
    id: createBlockId(),
    type: def.type,
    order,
    layout: { ...def.defaultLayout },
    content: {
      en: structuredClone(def.defaultContent.en),
      ar: structuredClone(def.defaultContent.ar),
    },
    mediaIds: [],
    embedUrl: null,
  };
}
