'use client';

import Link from 'next/link';
import { ArrowUpRight, Info, AlertTriangle, Sparkles, Quote as QuoteIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { validateEmbedUrl } from '@/features/projects/schemas/project.contracts';

export function HeadingBlock({ content }) {
  const level = content?.level || 'h2';
  const id = content?.chapterId || undefined;
  const sizeClass =
    level === 'h1'
      ? 'text-3xl sm:text-4xl font-extrabold tracking-tight'
      : level === 'h3'
        ? 'text-xl sm:text-2xl font-bold'
        : 'text-2xl sm:text-3xl font-bold tracking-tight';

  const Tag = level === 'h1' || level === 'h3' ? level : 'h2';

  return (
    <Tag id={id} className={cn('scroll-mt-28 text-inherit', sizeClass)}>
      {content?.isChapter && (
        <span className="me-2 inline-block h-2 w-2 rounded-full bg-[var(--project-accent,#b6f04a)] align-middle" />
      )}
      {content?.text || 'Heading'}
    </Tag>
  );
}

export function ParagraphBlock({ content }) {
  return (
    <p className="text-base leading-relaxed opacity-85 sm:text-lg">
      {content?.text || ''}
    </p>
  );
}

export function RichTextBlock({ content }) {
  const blocks = Array.isArray(content?.blocks) ? content.blocks : [];
  if (!blocks.length && content?.text) {
    return <ParagraphBlock content={content} />;
  }

  return (
    <div className="space-y-4 text-base leading-relaxed opacity-90">
      {blocks.map((item, idx) => {
        if (item.type === 'list' && Array.isArray(item.items)) {
          return (
            <ul key={idx} className="list-disc space-y-1.5 ps-6">
              {item.items.map((li, i) => (
                <li key={i}>{li}</li>
              ))}
            </ul>
          );
        }
        if (item.type === 'ordered' && Array.isArray(item.items)) {
          return (
            <ol key={idx} className="list-decimal space-y-1.5 ps-6">
              {item.items.map((li, i) => (
                <li key={i}>{li}</li>
              ))}
            </ol>
          );
        }
        if (item.type === 'code') {
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-xs text-[#b6f04a]"
            >
              <code>{item.text}</code>
            </pre>
          );
        }
        return <p key={idx}>{item.text}</p>;
      })}
    </div>
  );
}

export function QuoteBlock({ content }) {
  return (
    <blockquote className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-6 ps-8 sm:p-8">
      <QuoteIcon className="mb-3 h-6 w-6 text-[var(--project-accent,#b6f04a)] opacity-80" />
      <p className="text-lg font-medium italic leading-relaxed sm:text-xl">
        &ldquo;{content?.text || ''}&rdquo;
      </p>
      {(content?.author || content?.role) && (
        <footer className="mt-4 flex items-center gap-2 text-sm opacity-70">
          <span className="font-semibold text-white">{content.author}</span>
          {content?.role && <span>· {content.role}</span>}
        </footer>
      )}
    </blockquote>
  );
}

export function CalloutBlock({ content }) {
  const variant = content?.variant || 'accent';
  const Icon = variant === 'warning' ? AlertTriangle : variant === 'info' ? Info : Sparkles;
  const styles =
    variant === 'warning'
      ? 'border-amber-400/35 bg-amber-500/10 text-amber-100'
      : variant === 'info'
        ? 'border-sky-400/35 bg-sky-500/10 text-sky-100'
        : 'border-[#b6f04a]/35 bg-[#b6f04a]/10 text-white';

  return (
    <div className={cn('flex items-start gap-3.5 rounded-2xl border p-5', styles)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--project-accent,#b6f04a)]" />
      <div className="space-y-1">
        {content?.title && <h4 className="font-bold">{content.title}</h4>}
        <p className="text-sm leading-relaxed opacity-85">{content?.text}</p>
      </div>
    </div>
  );
}

export function DividerBlock({ content }) {
  return (
    <hr
      className={cn(
        'border-t border-white/12',
        content?.style === 'dashed' && 'border-dashed',
        content?.style === 'dotted' && 'border-dotted'
      )}
    />
  );
}

export function SpacerBlock({ content }) {
  const height = Math.min(240, Math.max(8, Number(content?.height) || 48));
  return <div aria-hidden="true" style={{ height: `${height}px` }} />;
}

export function ButtonBlock({ content }) {
  const href = content?.href || '#';
  const isExternal = content?.openInNewTab || href.startsWith('http');
  const variantClass =
    content?.variant === 'secondary'
      ? 'border border-white/20 bg-white/5 text-white hover:bg-white/10'
      : 'bg-[var(--project-accent,#b6f04a)] text-[#0a0c0a] hover:brightness-110';

  if (isExternal) {
    const check = validateEmbedUrl(href, { allowRelative: true });
    const safeHref = check.valid ? check.normalizedUrl : '#';
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all',
          variantClass
        )}
      >
        <span>{content?.label || 'Open Link'}</span>
        <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all',
        variantClass
      )}
    >
      <span>{content?.label || 'Explore'}</span>
      <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
    </Link>
  );
}

export function ExternalLinkBlock({ content }) {
  const check = validateEmbedUrl(content?.url || '', { allowRelative: true });
  const safeUrl = check.valid ? check.normalizedUrl : '#';

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.03] p-5 transition-colors hover:border-[#b6f04a]/45 hover:bg-white/[0.06]"
    >
      <div className="space-y-1">
        <h4 className="font-bold text-white group-hover:text-[#b6f04a]">
          {content?.title || 'External Resource'}
        </h4>
        {content?.description && (
          <p className="text-sm text-zinc-400">{content.description}</p>
        )}
        <p className="font-mono text-xs text-zinc-500">{safeUrl}</p>
      </div>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-300 group-hover:border-[#b6f04a] group-hover:text-[#b6f04a]">
        <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
      </span>
    </a>
  );
}
