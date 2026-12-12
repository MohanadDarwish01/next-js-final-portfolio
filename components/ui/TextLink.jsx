'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function TextLink({
  route,
  label,
  icon,
  compact = false,
  onClick,
  className = '',
}) {
  const pathname = usePathname();
  const isActive =
    route === '/'
      ? pathname === '/'
      : pathname === route || pathname.startsWith(`${route}/`);

  return (
    <Link
      href={route}
      onClick={onClick}
      className={cn(
        'group relative inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200',
        isActive
          ? 'font-semibold text-[var(--nav-active-text)]'
          : 'text-[var(--nav-text)] hover:text-[var(--nav-text-hover)]',
        compact && 'px-3 py-2',
        className
      )}
    >
      {isActive && (
        <motion.span
          layoutId="navbar-active-pill"
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="absolute inset-0 -z-10 rounded-full border border-[var(--nav-active-border)] bg-[var(--nav-active-bg)] [box-shadow:var(--nav-active-shadow)]"
        />
      )}

      {icon && (
        <span
          className={cn(
            'transition-transform duration-200 group-hover:-translate-y-0.5',
            isActive
              ? 'text-[var(--nav-active-text)]'
              : 'text-[var(--nav-icon)] group-hover:text-[var(--nav-active-text)]'
          )}
        >
          {icon}
        </span>
      )}

      <span className="whitespace-nowrap">{label}</span>
    </Link>
  );
}