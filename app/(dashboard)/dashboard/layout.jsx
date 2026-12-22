'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutTemplate,
  Settings,
  Sparkles,
} from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/projects', label: 'Projects', icon: FolderKanban },
  { href: '/dashboard/media', label: 'Media Library', icon: ImageIcon },
  { href: '/dashboard/templates', label: 'Templates', icon: LayoutTemplate },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const isBuilderRoute = pathname?.includes('/edit');

  if (isBuilderRoute) {
    return (
      <>
        <Toaster position="bottom-right" />
        {children}
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a0c0a] text-white">
      <Toaster position="bottom-right" />

      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-e border-white/10 bg-[#0d110d] p-5 md:flex">
        <div className="space-y-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#b6f04a] text-[#0a0c0a]">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="text-sm font-extrabold tracking-tight">PORTFOLIO STUDIO</span>
            </div>
            <p className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] text-amber-200">
              UI Preview · Mock State Only
            </p>
          </div>

          <nav aria-label="Dashboard navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/dashboard'
                  ? pathname === '/dashboard'
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors',
                    active
                      ? 'bg-[#b6f04a] text-[#0a0c0a]'
                      : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/10 pt-4">
          <Link
            href="/projects"
            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-zinc-300 hover:border-[#b6f04a]/45 hover:text-[#b6f04a]"
          >
            <span>Public Archive</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/"
            className="block px-3.5 py-1.5 text-xs text-zinc-500 hover:text-zinc-300"
          >
            ← Back to Portfolio Home
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10">
        {children}
      </main>
    </div>
  );
}
