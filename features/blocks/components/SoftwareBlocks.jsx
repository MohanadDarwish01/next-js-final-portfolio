'use client';

import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  GitBranch,
  GitFork,
  Globe,
  Maximize2,
  Minimize2,
  Monitor,
  Play,
  RotateCw,
  ShieldAlert,
  Smartphone,
  Star,
  Tablet,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { validateEmbedUrl } from '@/features/projects/schemas/project.contracts';

const DEVICE_WIDTHS = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

export function WebsiteEmbedBlock({ content, settings }) {
  const [device, setDevice] = useState(settings?.device || 'desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showFallback, setShowFallback] = useState(false);
  const [hasLoadedInteractive, setHasLoadedInteractive] = useState(!content?.clickToLoad);

  const urlCheck = validateEmbedUrl(content?.url || '', { allowRelative: true });
  const height = Math.min(900, Math.max(320, Number(settings?.height) || 560));

  const wrapperClass = isFullscreen
    ? 'fixed inset-0 z-50 flex flex-col bg-[#0a0c0a] p-4 sm:p-6'
    : 'overflow-hidden rounded-2xl border border-white/12 bg-[#0d110d] shadow-2xl';

  return (
    <div className={wrapperClass}>
      {/* Browser Chrome & Responsive Controls */}
      {settings?.showBrowserFrame !== false && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#121612] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#b6f04a]/85" />
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1 font-mono text-xs text-zinc-300 sm:flex">
              <Globe className="h-3.5 w-3.5 text-[#b6f04a]" />
              <span className="max-w-[260px] truncate">
                {urlCheck.valid ? urlCheck.normalizedUrl : 'Invalid URL'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Device Viewport Switcher */}
            <div
              role="group"
              aria-label="Preview viewport size"
              className="flex items-center rounded-full border border-white/10 bg-black/40 p-0.5"
            >
              {[
                { id: 'desktop', icon: Monitor, label: 'Desktop' },
                { id: 'tablet', icon: Tablet, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ].map((item) => {
                const Icon = item.icon;
                const active = device === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDevice(item.id)}
                    aria-label={`${item.label} preview`}
                    aria-pressed={active}
                    className={cn(
                      'flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors',
                      active ? 'bg-[#b6f04a] text-[#0a0c0a]' : 'text-zinc-400 hover:text-white'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsLoading(true);
                setShowFallback(false);
                setReloadKey((k) => k + 1);
              }}
              aria-label="Reload preview"
              title="Reload iframe"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 hover:border-white/25 hover:text-white"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>

            {settings?.allowFullscreen !== false && (
              <button
                type="button"
                onClick={() => setIsFullscreen((v) => !v)}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen preview'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 hover:border-white/25 hover:text-white"
              >
                {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            )}

            {urlCheck.valid && (
              <a
                href={urlCheck.normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#b6f04a]/45 bg-[#b6f04a]/10 px-3 text-xs font-semibold text-[#b6f04a] hover:bg-[#b6f04a] hover:text-[#0a0c0a]"
              >
                <span>Open Live Demo</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Viewport Stage */}
      <div className={cn('relative flex w-full justify-center bg-[#070907] p-3 sm:p-5', isFullscreen && 'flex-1')}>
        {!urlCheck.valid || showFallback ? (
          <div className="flex w-full max-w-3xl flex-col items-center justify-center gap-4 rounded-xl border border-white/10 bg-[#101410] p-6 text-center">
            {content?.fallbackImage && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={content.fallbackImage}
                alt={content?.title || 'Demo fallback'}
                className="max-h-72 w-full rounded-xl border border-white/10 object-cover"
              />
            )}
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <ShieldAlert className="h-4 w-4" />
                <span>{urlCheck.valid ? 'Embed preview unavailable' : urlCheck.reason}</span>
              </div>
              <h4 className="text-lg font-bold text-white">{content?.title || 'Live Application Demo'}</h4>
              {content?.description && <p className="text-sm text-zinc-400">{content.description}</p>}
            </div>
            {urlCheck.valid && (
              <a
                href={urlCheck.normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#b6f04a] px-5 py-2.5 text-xs font-bold text-[#0a0c0a]"
              >
                <span>Open Live Demo in New Tab</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        ) : !hasLoadedInteractive ? (
          <div
            style={{ height: `${height}px` }}
            className="relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#101410]"
          >
            {content?.fallbackImage && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={content.fallbackImage}
                alt={content?.title || 'Click to load demo'}
                className="absolute inset-0 h-full w-full object-cover opacity-30 blur-[2px]"
              />
            )}
            <div className="relative z-10 flex flex-col items-center gap-3 p-6 text-center">
              <h4 className="text-xl font-bold text-white">{content?.title || 'Interactive Demo'}</h4>
              {content?.description && <p className="max-w-md text-sm text-zinc-300">{content.description}</p>}
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  setHasLoadedInteractive(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#b6f04a] px-6 py-3 text-sm font-bold text-[#0a0c0a] shadow-lg hover:brightness-110"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Launch Interactive Preview</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            style={{
              width: DEVICE_WIDTHS[device] || '100%',
              height: isFullscreen ? '100%' : `${height}px`,
            }}
            className="relative max-w-full overflow-hidden rounded-xl border border-white/15 bg-black shadow-2xl transition-[width] duration-300"
          >
            {isLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0a0c0a]/85 text-xs font-mono text-[#b6f04a]">
                Loading interactive viewport ({device})...
              </div>
            )}
            <iframe
              key={`${reloadKey}-${urlCheck.normalizedUrl}`}
              src={urlCheck.normalizedUrl}
              title={content?.title || 'Interactive website preview'}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setIsLoading(false)}
              onError={() => {
                setIsLoading(false);
                setShowFallback(true);
              }}
              className="h-full w-full border-0 bg-white"
            />
          </div>
        )}
      </div>

      {/* Caption footer */}
      {(content?.title || content?.description) && !isFullscreen && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#101410] px-4 py-3 text-xs">
          <div>
            <span className="font-semibold text-white">{content.title}</span>
            {content.description && <span className="ms-2 text-zinc-400">— {content.description}</span>}
          </div>
          <button
            type="button"
            onClick={() => setShowFallback((v) => !v)}
            className="font-mono text-[11px] text-zinc-400 underline hover:text-white"
          >
            {showFallback ? 'Try Embed' : 'Show Fallback'}
          </button>
        </div>
      )}
    </div>
  );
}

export function FigmaEmbedBlock({ content, settings }) {
  const urlCheck = validateEmbedUrl(content?.url || '', { allowRelative: false });
  const height = Number(settings?.height) || 480;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#101410]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <span className="text-sm font-bold text-white">{content?.title || 'Figma Prototype'}</span>
        {urlCheck.valid && (
          <a
            href={urlCheck.normalizedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b6f04a] hover:underline"
          >
            <span>Open in Figma</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
      {urlCheck.valid ? (
        <iframe
          src={urlCheck.normalizedUrl}
          title={content?.title || 'Figma prototype'}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-popups"
          referrerPolicy="strict-origin-when-cross-origin"
          style={{ height: `${height}px` }}
          className="w-full border-0 bg-[#121612]"
        />
      ) : (
        <div className="p-6 text-center text-sm text-zinc-400">
          Provide a valid HTTPS Figma embed URL.
        </div>
      )}
    </div>
  );
}

export function CodeSnippetBlock({ content }) {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const lines = String(content?.code || '').split('\n');

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(content?.code || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0b0e0b]">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#121612] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-semibold text-zinc-200">
            {content?.filename || 'snippet.js'}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-[#b6f04a]">
            {content?.language || 'js'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-xs text-zinc-300 hover:text-white"
          >
            {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            <span>{collapsed ? 'Expand' : 'Collapse'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-xs text-zinc-300 hover:border-[#b6f04a]/50 hover:text-[#b6f04a]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#b6f04a]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
      {!collapsed && (
        <pre dir="ltr" className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-200 sm:text-sm">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex">
                {content?.showLineNumbers !== false && (
                  <span className="me-4 w-7 select-none text-end text-zinc-600">{i + 1}</span>
                )}
                <span className="flex-1 whitespace-pre">{line}</span>
              </div>
            ))}
          </code>
        </pre>
      )}
    </div>
  );
}

export function ApiShowcaseBlock({ content }) {
  const method = (content?.method || 'GET').toUpperCase();
  const methodColor =
    method === 'POST'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
      : method === 'DELETE'
        ? 'bg-rose-500/15 text-rose-300 border-rose-400/35'
        : 'bg-[#b6f04a]/15 text-[#b6f04a] border-[#b6f04a]/35';

  return (
    <div dir="ltr" className="space-y-4 rounded-2xl border border-white/12 bg-[#0d110d] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className={cn('rounded-full border px-3 py-1 font-mono text-xs font-bold', methodColor)}>
            {method}
          </span>
          <code className="font-mono text-sm font-semibold text-white">{content?.endpoint}</code>
        </div>
        {content?.responseStatus && (
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-xs text-emerald-300">
            {content.responseStatus}
          </span>
        )}
      </div>
      {content?.description && <p className="text-sm text-zinc-300">{content.description}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">Request Headers</span>
          <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/50 p-3.5 font-mono text-xs text-zinc-300">
            {content?.requestHeaders || 'Accept: application/json'}
          </pre>
        </div>
        <div className="space-y-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">Response Body</span>
          <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/50 p-3.5 font-mono text-xs text-[#b6f04a]">
            {content?.responseBody || '{}'}
          </pre>
        </div>
      </div>
    </div>
  );
}

export function ArchitectureDiagramBlock({ content }) {
  // Parse simple arrow nodes safely as inert visual cards (no unsafe SVG/HTML injection)
  const rawLines = String(content?.code || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('flowchart') && !l.startsWith('graph'));

  return (
    <div className="space-y-4 rounded-2xl border border-white/12 bg-[#101410] p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">{content?.title || 'Architecture Diagram'}</h3>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#b6f04a]">
          {content?.diagramType || 'flowchart'}
        </span>
      </div>

      {rawLines.length > 0 && (
        <div dir="ltr" className="grid gap-2.5 sm:grid-cols-2">
          {rawLines.map((line, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-4 py-3 font-mono text-xs text-zinc-200"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#b6f04a]" />
              <span className="truncate">{line}</span>
            </div>
          ))}
        </div>
      )}

      {content?.caption && <p className="text-xs text-zinc-400">{content.caption}</p>}
    </div>
  );
}

export function TechStackBlock({ content }) {
  const items = Array.isArray(content?.items) ? content.items : [];
  return (
    <div className="space-y-4">
      {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((tech, i) => (
          <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">{tech.name}</span>
              {tech.version && (
                <span className="font-mono text-[11px] text-[#b6f04a]">{tech.version}</span>
              )}
            </div>
            <p className="mt-1 text-xs font-medium text-zinc-400">{tech.category}</p>
            {tech.description && <p className="mt-2 text-xs text-zinc-300">{tech.description}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GithubRepoBlock({ content }) {
  const check = validateEmbedUrl(content?.repoUrl || '', { allowRelative: false });
  const safeUrl = check.valid ? check.normalizedUrl : '#';

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col justify-between gap-4 rounded-2xl border border-white/12 bg-[#101410] p-5 transition-colors hover:border-[#b6f04a]/45 sm:flex-row sm:items-center"
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-[#b6f04a]" />
          <span className="font-mono text-base font-bold text-white group-hover:text-[#b6f04a]">
            {content?.repoName || 'repository'}
          </span>
          {content?.primaryLanguage && (
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-300">
              {content.primaryLanguage}
            </span>
          )}
        </div>
        {content?.description && <p className="text-sm text-zinc-400">{content.description}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-4 font-mono text-xs text-zinc-300">
        <span className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5 text-amber-400" />
          {content?.stars ?? 0}
        </span>
        <span className="flex items-center gap-1">
          <GitFork className="h-3.5 w-3.5 text-zinc-400" />
          {content?.forks ?? 0}
        </span>
        <ExternalLink className="h-4 w-4 text-[#b6f04a]" />
      </div>
    </a>
  );
}

export function TerminalShowcaseBlock({ content }) {
  const [copied, setCopied] = useState(false);
  const commands = Array.isArray(content?.commands) ? content.commands : [];

  const copyAll = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(commands.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div dir="ltr" className="overflow-hidden rounded-2xl border border-white/12 bg-[#080a08]">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#121612] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-zinc-300">
          <TerminalIcon className="h-3.5 w-3.5 text-[#b6f04a]" />
          <span>{content?.title || 'Terminal'}</span>
        </div>
        <button
          type="button"
          onClick={copyAll}
          className="flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[11px] text-zinc-300 hover:text-[#b6f04a]"
        >
          {copied ? <Check className="h-3 w-3 text-[#b6f04a]" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="space-y-1.5 p-4 font-mono text-xs sm:text-sm">
        {commands.map((cmd, i) => (
          <div key={i} className="text-white">
            <span className="me-2 text-[#b6f04a]">$</span>
            {cmd}
          </div>
        ))}
        {content?.output && (
          <pre className="mt-3 border-t border-white/10 pt-3 text-xs text-emerald-300 whitespace-pre-wrap">
            {content.output}
          </pre>
        )}
      </div>
    </div>
  );
}

export function ProjectMetricsBlock({ content }) {
  const metrics = Array.isArray(content?.metrics) ? content.metrics : [];
  return (
    <div className="space-y-4">
      {content?.title && <h3 className="text-lg font-bold text-white">{content.title}</h3>}
      <div className="grid gap-4 sm:grid-cols-3">
        {metrics.map((m, i) => (
          <div key={i} className="rounded-2xl border border-white/10 bg-[#101410] p-5">
            <p className="text-xs font-medium text-zinc-400">{m.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-white">{m.value}</p>
            {m.delta && <p className="mt-1 font-mono text-xs text-[#b6f04a]">{m.delta}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
