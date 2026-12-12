'use client';

import CommonSwiper from '@/components/common/CommonSwiper';
import ServiceCard from './ServiceCard';

export default function ServicesSwiper({
  items = [],
  ctaLabel,
  href = '/contact',
  lang = 'en',
  autoplay = true,
  autoplayDelay = 4500,
  className = '',
}) {
  if (!items.length) return null;

  return (
    <CommonSwiper
      items={items}
      lang={lang}
      autoplay={autoplay}
      autoplayDelay={autoplayDelay}
      className={className}
      renderItem={(service, { index, isActive, goToSlide }) => (
        <ServiceCard
          service={service}
          index={index}
          isActive={isActive}
          onSelect={goToSlide}
          ctaLabel={ctaLabel}
          href={service?.href || href}
        />
      )}
    />
  );
}