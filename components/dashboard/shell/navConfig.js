import {
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  Newspaper,
  Settings,
  ShieldCheck,
  Star,
} from 'lucide-react';

/**
 * Resolve role-based navigation groups using the existing `useDashboardLocale()` dictionary.
 * Preserves existing `owner`, `editor`, and `super_admin` route access without adding permissions.
 */
export function getDashboardNavGroups({ isSuperAdmin, t }) {
  if (isSuperAdmin) {
    return [
      {
        id: 'platform',
        label: t.shell.groups.platform,
        items: [
          {
            href: '/dashboard/super-admin',
            label: t.nav.superAdmin,
            icon: ShieldCheck,
          },
        ],
      },
    ];
  }

  return [
    {
      id: 'workspace',
      label: t.shell.groups.workspace,
      items: [
        { href: '/dashboard', label: t.nav.overview, icon: LayoutDashboard },
        { href: '/dashboard/projects', label: t.nav.projects, icon: FolderKanban },
      ],
    },
    {
      id: 'content',
      label: t.shell.groups.content,
      items: [
        { href: '/dashboard/pulse', label: t.nav.pulse, icon: Newspaper },
        { href: '/dashboard/reviews', label: t.nav.reviews, icon: Star },
        {
          href: '/dashboard/services-about',
          label: t.nav.servicesAbout,
          icon: Layers,
        },
      ],
    },
    {
      id: 'inbound',
      label: t.shell.groups.inbound,
      items: [{ href: '/dashboard/inquiries', label: t.nav.inquiries, icon: Inbox }],
    },
    {
      id: 'system',
      label: t.shell.groups.system,
      items: [{ href: '/dashboard/settings', label: t.nav.settings, icon: Settings }],
    },
  ];
}

export function isNavItemActive(pathname, href) {
  if (href === '/dashboard') return pathname === '/dashboard';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Derive topbar breadcrumbs from the current pathname and resolved nav groups.
 */
export function getBreadcrumbs({ pathname, groups, t }) {
  const flatItems = groups.flatMap((g) => g.items);
  const matched = flatItems.find((item) => isNavItemActive(pathname, item.href));

  if (!matched) {
    return [{ label: t.shell.breadcrumbs.studio, href: '/dashboard' }];
  }

  const crumbs = [{ label: matched.label, href: matched.href }];

  if (pathname === '/dashboard/projects/new') {
    crumbs.push({
      label: t.shell.breadcrumbs.newProject,
      href: pathname,
    });
  } else if (
    pathname.startsWith('/dashboard/projects/') &&
    pathname !== '/dashboard/projects'
  ) {
    crumbs.push({
      label: t.shell.breadcrumbs.editProject,
      href: pathname,
    });
  }

  return crumbs;
}
