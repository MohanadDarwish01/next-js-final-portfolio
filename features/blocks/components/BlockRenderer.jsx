'use client';

import { cn } from '@/lib/utils';
import {
  ButtonBlock,
  CalloutBlock,
  DividerBlock,
  ExternalLinkBlock,
  HeadingBlock,
  ParagraphBlock,
  QuoteBlock,
  RichTextBlock,
  SpacerBlock,
} from './BasicBlocks';
import {
  AudioPlayerBlock,
  BeforeAfterBlock,
  BentoGalleryBlock,
  CarouselBlock,
  DeviceMockupBlock,
  ImageAndTextBlock,
  ImageGridBlock,
  ImageWithCaptionBlock,
  MasonryGalleryBlock,
  PdfPreviewBlock,
  SingleImageBlock,
  VideoPlayerBlock,
} from './MediaBlocks';
import {
  BrandIdentityBlock,
  ColorPaletteBlock,
  DesignSystemBlock,
  LogoVariationsBlock,
  ProjectTimelineBlock,
  SocialCampaignBlock,
  TypographyShowcaseBlock,
  UiScreenGalleryBlock,
  UserJourneyBlock,
} from './CreativeBlocks';
import {
  ApiShowcaseBlock,
  ArchitectureDiagramBlock,
  CodeSnippetBlock,
  FigmaEmbedBlock,
  GithubRepoBlock,
  ProjectMetricsBlock,
  TechStackBlock,
  TerminalShowcaseBlock,
  WebsiteEmbedBlock,
} from './SoftwareBlocks';
import { ColumnsLayoutBlock, LayoutSectionBlock } from './LayoutBlocks';

const MAX_NESTING_DEPTH = 3;

const WIDTH_CLASSES = {
  narrow: 'mx-auto max-w-2xl',
  contained: 'mx-auto max-w-4xl',
  wide: 'mx-auto max-w-6xl',
  full: 'w-full',
};

const PADDING_CLASSES = {
  none: 'py-0',
  sm: 'py-2',
  md: 'py-4',
  lg: 'py-8',
};

const ALIGN_CLASSES = {
  left: 'text-start',
  center: 'text-center',
  right: 'text-end',
};

/**
 * Shared Dynamic Block Renderer
 *
 * Used identically by the public `/projects/[slug]` page and the Visual Project Builder
 * canvas so editor previews accurately match the published experience.
 */
export default function BlockRenderer({ block, depth = 0, isEditor = false }) {
  if (!block || typeof block !== 'object') return null;

  // In public view, hidden blocks are omitted; in editor, wrapper handles dimmed state
  if (block.visible === false && !isEditor) return null;

  // Guard against excessive recursive nesting
  if (depth > MAX_NESTING_DEPTH) {
    return isEditor ? (
      <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-200">
        Maximum layout nesting depth ({MAX_NESTING_DEPTH}) reached.
      </div>
    ) : null;
  }

  const settings = block.settings || {};
  const widthClass = depth === 0 ? WIDTH_CLASSES[settings.width] || WIDTH_CLASSES.contained : 'w-full';
  const paddingClass = PADDING_CLASSES[settings.paddingY] || PADDING_CLASSES.md;
  const alignClass = ALIGN_CLASSES[settings.alignment] || '';

  const renderChild = (childBlock, nextDepth) => (
    <BlockRenderer
      key={childBlock.id}
      block={childBlock}
      depth={nextDepth}
      isEditor={isEditor}
    />
  );

  let inner = null;

  switch (block.type) {
    // Basic
    case 'heading':
      inner = <HeadingBlock content={block.content} />;
      break;
    case 'paragraph':
      inner = <ParagraphBlock content={block.content} />;
      break;
    case 'rich_text':
      inner = <RichTextBlock content={block.content} />;
      break;
    case 'quote':
      inner = <QuoteBlock content={block.content} />;
      break;
    case 'callout':
      inner = <CalloutBlock content={block.content} />;
      break;
    case 'divider':
      inner = <DividerBlock content={block.content} />;
      break;
    case 'spacer':
      inner = <SpacerBlock content={block.content} />;
      break;
    case 'button':
      inner = <ButtonBlock content={block.content} />;
      break;
    case 'external_link':
      inner = <ExternalLinkBlock content={block.content} />;
      break;

    // Media
    case 'single_image':
      inner = <SingleImageBlock content={block.content} />;
      break;
    case 'image_with_caption':
      inner = <ImageWithCaptionBlock content={block.content} />;
      break;
    case 'image_and_text':
      inner = <ImageAndTextBlock content={block.content} />;
      break;
    case 'image_grid':
      inner = <ImageGridBlock content={block.content} />;
      break;
    case 'masonry_gallery':
      inner = <MasonryGalleryBlock content={block.content} />;
      break;
    case 'bento_gallery':
      inner = <BentoGalleryBlock content={block.content} />;
      break;
    case 'carousel':
      inner = <CarouselBlock content={block.content} />;
      break;
    case 'video_player':
      inner = <VideoPlayerBlock content={block.content} />;
      break;
    case 'before_after':
      inner = <BeforeAfterBlock content={block.content} />;
      break;
    case 'audio_player':
      inner = <AudioPlayerBlock content={block.content} />;
      break;
    case 'pdf_preview':
      inner = <PdfPreviewBlock content={block.content} />;
      break;
    case 'device_mockup':
      inner = <DeviceMockupBlock content={block.content} />;
      break;

    // Layout
    case 'full_width_section':
      inner = <LayoutSectionBlock block={block} depth={depth} renderChild={renderChild} variant="full-width" />;
      break;
    case 'contained_section':
      inner = <LayoutSectionBlock block={block} depth={depth} renderChild={renderChild} variant="contained" />;
      break;
    case 'grouped_content':
      inner = <LayoutSectionBlock block={block} depth={depth} renderChild={renderChild} variant="grouped" />;
      break;
    case 'two_column':
      inner = <ColumnsLayoutBlock block={block} depth={depth} renderChild={renderChild} columns={2} />;
      break;
    case 'three_column':
      inner = <ColumnsLayoutBlock block={block} depth={depth} renderChild={renderChild} columns={3} />;
      break;
    case 'custom_columns':
      inner = <ColumnsLayoutBlock block={block} depth={depth} renderChild={renderChild} columns={2} />;
      break;
    case 'responsive_grid':
      inner = <ColumnsLayoutBlock block={block} depth={depth} renderChild={renderChild} columns="auto" />;
      break;

    // Creative Design
    case 'color_palette':
      inner = <ColorPaletteBlock content={block.content} />;
      break;
    case 'typography_showcase':
      inner = <TypographyShowcaseBlock content={block.content} />;
      break;
    case 'logo_variations':
      inner = <LogoVariationsBlock content={block.content} />;
      break;
    case 'brand_identity':
      inner = <BrandIdentityBlock content={block.content} />;
      break;
    case 'design_system':
      inner = <DesignSystemBlock content={block.content} />;
      break;
    case 'ui_screen_gallery':
      inner = <UiScreenGalleryBlock content={block.content} />;
      break;
    case 'user_journey':
      inner = <UserJourneyBlock content={block.content} />;
      break;
    case 'project_timeline':
      inner = <ProjectTimelineBlock content={block.content} />;
      break;
    case 'social_campaign':
      inner = <SocialCampaignBlock content={block.content} />;
      break;

    // Software Engineering
    case 'website_embed':
      inner = <WebsiteEmbedBlock content={block.content} settings={settings} />;
      break;
    case 'figma_embed':
      inner = <FigmaEmbedBlock content={block.content} settings={settings} />;
      break;
    case 'code_snippet':
      inner = <CodeSnippetBlock content={block.content} />;
      break;
    case 'api_showcase':
      inner = <ApiShowcaseBlock content={block.content} />;
      break;
    case 'architecture_diagram':
      inner = <ArchitectureDiagramBlock content={block.content} />;
      break;
    case 'tech_stack':
      inner = <TechStackBlock content={block.content} />;
      break;
    case 'github_repo':
      inner = <GithubRepoBlock content={block.content} />;
      break;
    case 'terminal_showcase':
      inner = <TerminalShowcaseBlock content={block.content} />;
      break;
    case 'project_metrics':
      inner = <ProjectMetricsBlock content={block.content} />;
      break;

    default:
      inner = isEditor ? (
        <div className="rounded-xl border border-dashed border-white/20 p-4 text-xs text-zinc-400">
          Unsupported block type: <code className="text-[#b6f04a]">{block.type}</code>
        </div>
      ) : null;
  }

  if (!inner) return null;

  return (
    <div
      style={{
        backgroundColor: settings.backgroundColor || undefined,
        color: settings.textColor || undefined,
      }}
      className={cn(
        widthClass,
        paddingClass,
        alignClass,
        settings.backgroundColor && 'rounded-2xl px-4 sm:px-6',
        block.visible === false && isEditor && 'opacity-45'
      )}
    >
      {inner}
    </div>
  );
}
