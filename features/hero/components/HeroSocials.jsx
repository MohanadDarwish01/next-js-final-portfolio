'use client';

import Skeleton from '@/components/common/Skeleton';
import {
  FaGithub,
  FaLinkedinIn,
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaTiktok,
} from 'react-icons/fa6';

const SOCIAL_ICONS = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  facebook: FaFacebookF,
  instagram: FaInstagram,
  whatsapp: FaWhatsapp,
  tiktok: FaTiktok,
};

const SOCIAL_HOVER_STYLES = {
  github: 'hover:border-white/40 hover:bg-black hover:text-white',
  linkedin: 'hover:border-[#0A66C2] hover:bg-[#0A66C2] hover:text-white',
  facebook: 'hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white',
  instagram:
    'hover:border-transparent hover:bg-gradient-to-br hover:from-yellow-400 hover:via-pink-500 hover:to-purple-600 hover:text-white',
  whatsapp: 'hover:border-[#25D366] hover:bg-[#25D366] hover:text-white',
  tiktok: 'hover:border-[#FE2C55] hover:bg-[#FE2C55] hover:text-white',
};

function getSocialLabel(type) {
  return type ? `${type.charAt(0).toUpperCase()}${type.slice(1)}` : 'Social link';
}

function SocialLink({ item }) {
  const Icon = SOCIAL_ICONS[item.type];

  if (!Icon || !item.href) return null;

  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={getSocialLabel(item.type)}
      className={`
        group flex h-[clamp(2.25rem,2.9vw,2.75rem)] w-[clamp(2.25rem,2.9vw,2.75rem)]
        items-center justify-center rounded-full
        border border-white/15 bg-white/5 text-zinc-200 backdrop-blur-md
        transition-all duration-300
        hover:-translate-y-1 hover:scale-110
        ${SOCIAL_HOVER_STYLES[item.type] || 'hover:bg-[#b6f04a] hover:text-black'}
      `}
    >
      <Icon className="text-[clamp(0.95rem,1.2vw,1.125rem)] transition-transform duration-300 group-hover:rotate-6" />
    </a>
  );
}

export default function HeroSocials({ socials = [], status, className = '' }) {
  if (status === 'loading') {
    return (
      <nav
        className={`flex flex-wrap gap-[clamp(0.5rem,0.8vw,0.75rem)] ${className}`}
        aria-label="Loading social links"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton
            key={index}
            className="h-[clamp(2.25rem,2.9vw,2.75rem)] w-[clamp(2.25rem,2.9vw,2.75rem)] rounded-full"
          />
        ))}
      </nav>
    );
  }

  const validSocials = socials.filter((item) => item?.type && item?.href);

  if (!validSocials.length) return null;

  return (
    <nav
      className={`flex flex-wrap gap-[clamp(0.5rem,0.8vw,0.75rem)] ${className}`}
      aria-label="Social links"
    >
      {validSocials.map((item, index) => (
        <SocialLink key={item.id || `${item.type}-${index}`} item={item} />
      ))}
    </nav>
  );
}