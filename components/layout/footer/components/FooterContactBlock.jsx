'use client';

import { useState } from 'react';
import {
  Briefcase,
  Camera,
  Check,
  Code2,
  Globe,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';

const SOCIAL_ICONS = {
  instagram: Camera,
  linkedin: Briefcase,
  github: Code2,
};

export default function FooterContactBlock({ content }) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    if (!content?.email) return;
    try {
      await navigator.clipboard.writeText(content.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col items-start space-y-4 text-start">
      <h3 className="text-base font-bold tracking-tight text-white">
        {content.contactTitle}
      </h3>

      <ul className="space-y-3.5 text-sm text-zinc-400">
        {/* Email (click to copy) */}
        {content.email && (
          <li>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group inline-flex cursor-pointer items-center gap-3 text-start transition-colors duration-200 hover:text-white"
            >
              {copied ? (
                <Check className="h-4 w-4 shrink-0 text-[#b6f04a]" />
              ) : (
                <Mail className="h-4 w-4 shrink-0 text-[#9ce62a]" />
              )}
              <span dir="ltr">{content.email}</span>
              {copied && (
                <span className="rounded-full bg-[#b6f04a]/15 px-2 py-0.5 text-[11px] font-medium text-[#b6f04a]">
                  {content.copiedLabel}
                </span>
              )}
            </button>
          </li>
        )}

        {/* Phone */}
        {content.phone && (
          <li>
            <a
              href={content.phoneHref || `tel:${content.phone}`}
              className="inline-flex items-center gap-3 transition-colors duration-200 hover:text-white"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#9ce62a]" />
              <span dir="ltr">{content.phone}</span>
            </a>
          </li>
        )}

        {/* Location */}
        {content.location && (
          <li className="inline-flex items-center gap-3">
            <MapPin className="h-4 w-4 shrink-0 text-[#9ce62a]" />
            <span>{content.location}</span>
          </li>
        )}
      </ul>

      {/* 3 Circular Social Buttons */}
      {Array.isArray(content.socials) && content.socials.length > 0 && (
        <div className="flex items-center gap-3 pt-2">
          {content.socials.map((social) => {
            const Icon = SOCIAL_ICONS[social.id] || Globe;
            return (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-zinc-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b6f04a] hover:bg-[#b6f04a]/12 hover:text-[#b6f04a]"
              >
                <Icon className="h-4 w-4" />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}