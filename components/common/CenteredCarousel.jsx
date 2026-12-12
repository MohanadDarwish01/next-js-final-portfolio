'use client';

import { useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Keyboard, Navigation } from 'swiper/modules';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import 'swiper/css';
import { cn } from '@/lib/utils';

const DEFAULT_BREAKPOINTS = {
  640: { slidesPerView: 1.5, spaceBetween: 22 },
  768: { slidesPerView: 1.95, spaceBetween: 24 },
  1024: { slidesPerView: 2.35, spaceBetween: 26 },
  1280: { slidesPerView: 2.55, spaceBetween: 28 },
};

export default function CenteredCarousel({
  items = [],
  renderItem,
  getKey = (item, idx) => item?.id ?? item?.slug ?? idx,
  getAriaLabel = (item, idx) =>
    item?.title || item?.name || `Slide ${idx + 1}`,
  lang = 'en',
  loopThreshold = 3,
  speed = 600,
  spaceBetween = 20,
  slidesPerView = 1.15,
  breakpoints = DEFAULT_BREAKPOINTS,
  showControls = true,
  showDots = true,
  edgeFade = true,
  topRightAction = null,
  className = '',
  swiperClassName = '',
  slideClassName = '',
}) {
  const isRtl = lang === 'ar';
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const total = items.length;
  const canLoop = total > loopThreshold;

  if (!total || typeof renderItem !== 'function') return null;

  const safeActiveIndex = Math.min(activeIndex, total - 1);
  const segmentWidth = 100 / total;
  const segmentOffset = (safeActiveIndex / total) * 100;

  const goToSlide = (idx) => {
    const swiper = swiperRef.current;
    if (!swiper) return;
    if (canLoop) {
      swiper.slideToLoop(idx);
    } else {
      swiper.slideTo(idx);
    }
  };

  return (
    <div className={cn('relative', className)}>
      {/* Top Toolbar: Counter + Sliding Neon Track + Prev/Next + Optional CTA */}
      {showControls && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              dir="ltr"
              className="flex items-baseline gap-1 font-mono text-sm font-bold tracking-wider"
            >
              <span className="text-base text-[#b6f04a]">
                {String(safeActiveIndex + 1).padStart(2, '0')}
              </span>
              <span className="text-white/30">/</span>
              <span className="text-xs text-zinc-500">
                {String(total).padStart(2, '0')}
              </span>
            </div>

            <div className="relative h-[2px] w-28 overflow-visible rounded-full bg-white/15 sm:w-44">
              <span
                className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#b6f04a] shadow-[0_0_12px_1px_rgba(182,240,74,0.9)] transition-all duration-300 ease-out"
                style={{
                  width: `${segmentWidth}%`,
                  insetInlineStart: `${segmentOffset}%`,
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label={isRtl ? 'السابق' : 'Previous slide'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white backdrop-blur-md transition-all duration-200 hover:border-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a] active:scale-95"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label={isRtl ? 'التالي' : 'Next slide'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white backdrop-blur-md transition-all duration-200 hover:border-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a] active:scale-95"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>

            {topRightAction}
          </div>
        </div>
      )}

      {/* Edge-Masked Centered Track */}
      <div
        className={cn(
          'relative -mx-5 -my-6 sm:-mx-8 lg:-mx-10',
          edgeFade &&
            '[mask-image:linear-gradient(to_right,transparent_0%,black_6%,black_94%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_6%,black_94%,transparent_100%)] md:[mask-image:linear-gradient(to_right,transparent_0%,black_12%,black_88%,transparent_100%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_12%,black_88%,transparent_100%)]'
        )}
      >
        <Swiper
          key={`${lang}-${total}`}
          dir={isRtl ? 'rtl' : 'ltr'}
          modules={[Keyboard, Navigation]}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
            setActiveIndex(swiper.realIndex || 0);
          }}
          onSlideChange={(swiper) => {
            setActiveIndex(swiper.realIndex || 0);
          }}
          loop={canLoop}
          centeredSlides
          grabCursor
          speed={speed}
          spaceBetween={spaceBetween}
          slidesPerView={slidesPerView}
          keyboard={{ enabled: true, onlyInViewport: true }}
          breakpoints={breakpoints}
          className={cn('!py-6', swiperClassName)}
        >
          {items.map((item, idx) => (
            <SwiperSlide
              key={getKey(item, idx)}
              className={cn('!h-auto', slideClassName)}
            >
              {({ isActive }) =>
                renderItem(item, {
                  index: idx,
                  isActive,
                  goToSlide: () => goToSlide(idx),
                })
              }
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Bottom Centered Pill Dots */}
      {showDots && total > 1 && (
        <div className="mt-7 flex items-center justify-center gap-2">
          {items.map((item, idx) => {
            const isCurrent = idx === safeActiveIndex;
            return (
              <button
                key={getKey(item, idx)}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={getAriaLabel(item, idx)}
                aria-current={isCurrent ? 'true' : undefined}
                className={cn(
                  'h-1.5 cursor-pointer rounded-full transition-all duration-300',
                  isCurrent
                    ? 'w-8 bg-[#b6f04a] shadow-[0_0_12px_rgba(182,240,74,0.85)]'
                    : 'w-1.5 bg-white/20 hover:bg-white/45'
                )}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}