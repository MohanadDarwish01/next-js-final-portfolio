import { cn } from '@/lib/utils';

export default function Skeleton({ className = '', ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-white/10', className)}
      {...props}
    />
  );
}