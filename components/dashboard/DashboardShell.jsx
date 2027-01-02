'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  useLogoutMutation,
  useStopImpersonationMutation,
} from '@/lib/dashboard-api/hooks';
import { useDashboardLocale } from './i18n';
import DashboardSidebar from './shell/DashboardSidebar';
import DashboardTopbar from './shell/DashboardTopbar';
import ImpersonationBanner from './shell/ImpersonationBanner';
import MobileNavDrawer from './shell/MobileNavDrawer';
import { NavigationGuardProvider } from './shell/NavigationGuardContext';
import { getBreadcrumbs, getDashboardNavGroups } from './shell/navConfig';

export default function DashboardShell({
  user,
  isImpersonating = false,
  fullWidth = false,
  children,
}) {
  const pathname = usePathname();
  const isProjectEditorRoute =
    pathname === '/dashboard/projects/new' ||
    /^\/dashboard\/projects\/[^/]+$/.test(pathname);
  const isFullWidth = fullWidth || isProjectEditorRoute;

  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isRtl, t, toggleLang } = useDashboardLocale();

  const logoutMutation = useLogoutMutation();
  const stopImpersonationMutation = useStopImpersonationMutation();

  const isSuperAdmin = user?.role === 'super_admin';
  const consoleLabel = isSuperAdmin
    ? t.superAdminConsole
    : user?.tenant?.slug || t.tenantConsole;

  const navGroups = getDashboardNavGroups({ isSuperAdmin, t });
  const breadcrumbs = getBreadcrumbs({ pathname, groups: navGroups, t });


  const handleLogout = async () => {
    if (logoutMutation.isPending) return;
    try {
      await logoutMutation.mutateAsync();
      router.replace('/dashboard/login');
      router.refresh();
    } catch {
      toast.error(t.shell.toasts.signOutError);
    }
  };

  const handleStopImpersonation = async () => {
    if (stopImpersonationMutation.isPending) return;
    try {
      const res = await stopImpersonationMutation.mutateAsync();
      toast.success(t.shell.toasts.impersonationEnded);
      router.replace(res?.restoredAdmin ? '/dashboard/super-admin' : '/dashboard/login');
      router.refresh();
    } catch (err) {
      toast.error(err?.message || t.shell.toasts.impersonationError);
    }
  };

  return (
    <NavigationGuardProvider>
      <div
        className={`studio-grid-bg flex w-full overflow-x-clip ${isFullWidth ? 'h-dvh overflow-hidden' : 'min-h-dvh'
          }`}
      >
        <DashboardSidebar
          pathname={pathname}
          groups={navGroups}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          brand={t.brand}
          consoleLabel={consoleLabel}
          navAriaLabel={t.shell.sidebar.navAria}
          collapseLabel={t.shell.sidebar.collapse}
          expandLabel={t.shell.sidebar.expand}
          user={user}
          isRtl={isRtl}
        />

        <MobileNavDrawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          pathname={pathname}
          groups={navGroups}
          brand={t.brand}
          consoleLabel={consoleLabel}
          drawerAriaLabel={t.shell.drawer.menuAria}
          closeAriaLabel={t.shell.drawer.closeMenuAria}
          user={user}
          isSuperAdmin={isSuperAdmin}
          signOutLabel={t.actions.signOut}
          signingOutLabel={t.actions.signingOut}
          isSigningOut={logoutMutation.isPending}
          onSignOut={handleLogout}
        />

        <div
          className={`flex min-w-0 flex-1 flex-col ${isFullWidth ? 'min-h-0 overflow-hidden' : ''
            }`}
        >
          {isImpersonating && (
            <ImpersonationBanner
              tenantSlug={user?.tenant?.slug}
              bannerText={t.impersonationBanner}
              exitLabel={t.actions.exitImpersonation}
              isPending={stopImpersonationMutation.isPending}
              onExit={handleStopImpersonation}
            />
          )}

          <DashboardTopbar
            breadcrumbs={breadcrumbs}
            breadcrumbAriaLabel={t.shell.topbar.breadcrumbAria}
            openMenuAriaLabel={t.shell.drawer.openMenuAria}
            profileMenuAriaLabel={t.shell.topbar.profileMenuAria}
            onOpenMobileMenu={() => setMobileOpen(true)}
            langLabel={t.actions.switchLang}
            onToggleLang={toggleLang}
            user={user}
            isSuperAdmin={isSuperAdmin}
            settingsLabel={t.nav.settings}
            signOutLabel={t.actions.signOut}
            signingOutLabel={t.actions.signingOut}
            isSigningOut={logoutMutation.isPending}
            onSignOut={handleLogout}
          />

          <main
            className={`w-full flex-1 ${isFullWidth
              ? 'flex min-h-0 flex-col overflow-hidden p-3 sm:p-4 lg:p-5'
              : 'mx-auto max-w-7xl p-4 sm:p-6 lg:p-8'
              }`}
          >
            {children}
          </main>

        </div>
      </div>
    </NavigationGuardProvider>
  );
}
