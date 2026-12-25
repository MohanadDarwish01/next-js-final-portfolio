'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  FolderKanban,
  Globe,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  useLogoutMutation,
  useStopImpersonationMutation,
} from '@/lib/dashboard-api/hooks';
import { useDashboardLocale } from './i18n';

export default function DashboardShell({
  user,
  isImpersonating = false,
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t, toggleLang } = useDashboardLocale();

  const logoutMutation = useLogoutMutation();
  const stopImpersonationMutation = useStopImpersonationMutation();

  const isSuperAdmin = user?.role === 'super_admin';

  const navItems = isSuperAdmin
    ? [
        {
          href: '/dashboard/super-admin',
          label: t.nav.superAdmin,
          icon: ShieldCheck,
        },
      ]
    : [
        { href: '/dashboard', label: t.nav.overview, icon: LayoutDashboard },
        { href: '/dashboard/projects', label: t.nav.projects, icon: FolderKanban },
        { href: '/dashboard/pulse', label: t.nav.pulse, icon: Newspaper },
        { href: '/dashboard/reviews', label: t.nav.reviews, icon: Star },
        { href: '/dashboard/inquiries', label: t.nav.inquiries, icon: Inbox },
        {
          href: '/dashboard/services-about',
          label: t.nav.servicesAbout,
          icon: Layers,
        },
        { href: '/dashboard/settings', label: t.nav.settings, icon: Settings },
      ];

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      router.replace('/dashboard/login');
      router.refresh();
    } catch {
      toast.error('Unable to sign out cleanly.');
    }
  };

  const handleStopImpersonation = async () => {
    try {
      const res = await stopImpersonationMutation.mutateAsync();
      toast.success('Impersonation ended.');
      router.replace(res?.restoredAdmin ? '/dashboard/super-admin' : '/dashboard/login');
      router.refresh();
    } catch (err) {
      toast.error(err?.message || 'Unable to stop impersonation.');
    }
  };

  const isActiveLink = (href) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="studio-grid-bg flex min-h-screen w-full">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col border-e border-white/10 bg-[#0b0f0b]/95 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#b6f04a]/40 bg-[#b6f04a]/10 text-[#b6f04a]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{t.brand}</p>
            <p className="truncate font-mono text-[11px] text-[#b6f04a]/80">
              {isSuperAdmin
                ? t.superAdminConsole
                : user?.tenant?.slug || t.tenantConsole}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActiveLink(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'border border-[#b6f04a]/35 bg-[#b6f04a]/12 text-[#b6f04a] shadow-[0_0_20px_-10px_rgba(182,240,74,0.85)]'
                    : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 rounded-xl border border-white/8 bg-white/[0.02] p-3">
            <p className="truncate text-xs font-semibold text-white">
              {user?.name}
            </p>
            <p className="truncate text-[11px] text-zinc-400">{user?.email}</p>
            <span className="mt-2 inline-flex rounded-full border border-[#b6f04a]/30 bg-[#b6f04a]/10 px-2 py-0.5 font-mono text-[10px] uppercase text-[#b6f04a]">
              {user?.role}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>
              {logoutMutation.isPending ? t.actions.signingOut : t.actions.signOut}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {isImpersonating && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 sm:px-6">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300" />
              <span>
                {t.impersonationBanner}:{' '}
                <strong className="font-mono text-white">
                  {user?.tenant?.slug}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={handleStopImpersonation}
              disabled={stopImpersonationMutation.isPending}
              className="cursor-pointer rounded-full border border-amber-300/40 bg-amber-400/20 px-3 py-1 font-semibold text-amber-100 transition hover:bg-amber-400/30"
            >
              {t.actions.exitImpersonation}
            </button>
          </div>
        )}

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#080a08]/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle sidebar"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-200 lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">
              {user?.tenant?.name || t.superAdminConsole}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-[#b6f04a]/45 hover:text-[#b6f04a]"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{t.actions.switchLang}</span>
            </button>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="border-b border-white/10 bg-[#0b0f0b] p-3 lg:hidden">
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActiveLink(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? 'border border-[#b6f04a]/35 bg-[#b6f04a]/12 text-[#b6f04a]'
                        : 'text-zinc-300 hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex w-full cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-sm text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                <span>{t.actions.signOut}</span>
              </button>
            </nav>
          </div>
        )}

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
