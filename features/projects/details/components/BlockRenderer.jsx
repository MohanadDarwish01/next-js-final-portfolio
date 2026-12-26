'use client';

import { HeroBlock } from './blocks/HeroBlock';
import { MetaMetricsBlock } from './blocks/MetaMetricsBlock';
import { NarrativeBlock } from './blocks/NarrativeBlock';
import { GalleryBlock } from './blocks/GalleryBlock';
import { TechStackBlock } from './blocks/TechStackBlock';
import { FeatureListBlock } from './blocks/FeatureListBlock';
import { NextProjectBlock } from './blocks/NextProjectBlock';
import { ProcessTimelineBlock } from './blocks/ProcessTimelineBlock';
import { TestimonialBlock } from './blocks/TestimonialBlock';
import { BeforeAfterBlock } from './blocks/BeforeAfterBlock';
import { CtaBannerBlock } from './blocks/CtaBannerBlock';
import { VideoWalkthroughBlock } from './blocks/VideoWalkthroughBlock';
import { MultiDeviceMockupBlock } from './blocks/MultiDeviceMockupBlock';
import { ScrollCarouselBlock } from './blocks/ScrollCarouselBlock';
import { LivePreviewBlock } from './blocks/LivePreviewBlock';
import { ColorPaletteBlock } from './blocks/ColorPaletteBlock';
import { TypographyBlock } from './blocks/TypographyBlock';
import { LogoShowcaseBlock } from './blocks/LogoShowcaseBlock';
import { SocialCampaignBlock } from './blocks/SocialCampaignBlock';

const BLOCK_MAP = {
    hero: HeroBlock,
    meta_metrics: MetaMetricsBlock,
    narrative: NarrativeBlock,
    gallery: GalleryBlock,
    tech_stack: TechStackBlock,
    features: FeatureListBlock,
    process: ProcessTimelineBlock,
    before_after: BeforeAfterBlock,
    testimonial: TestimonialBlock,
    cta_banner: CtaBannerBlock,
    next_project: NextProjectBlock,
    video_walkthrough: VideoWalkthroughBlock,
    device_mockup: MultiDeviceMockupBlock,
    scroll_carousel: ScrollCarouselBlock,
    live_preview: LivePreviewBlock,
    color_palette: ColorPaletteBlock,
    typography_specimen: TypographyBlock,
    logo_showcase: LogoShowcaseBlock,
    social_campaign: SocialCampaignBlock,
};

export function BlockRenderer({ blocks = [], isRtl = false }) {
    if (!Array.isArray(blocks) || blocks.length === 0) return null;

    return (
        <div className="flex flex-col gap-16 pb-24 sm:gap-24">
            {blocks.map((block) => {
                if (block.enabled === false) return null;
                const Component = BLOCK_MAP[block.type];
                if (!Component) return null;

                return (
                    <Component
                        key={block.id}
                        id={block.id}
                        ui={block.ui || {}}
                        content={block.content || {}}
                        isRtl={isRtl}
                    />
                );
            })}
        </div>
    );
}

export default BlockRenderer;
