'use client';

import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { Badge } from '../../../ui';

const STATUS_META = {
  not_saved_yet: { variant: 'neutral', dot: true, spin: false },
  all_saved: { variant: 'lime', dot: false, spin: false, icon: 'check' },
  unsaved_changes: { variant: 'warning', dot: true, spin: false },
  validation_failed: { variant: 'danger', dot: false, spin: false, icon: 'alert' },
  saving: { variant: 'info', dot: false, spin: true },
  publishing: { variant: 'info', dot: false, spin: true },
  unpublishing: { variant: 'info', dot: false, spin: true },
  retrying: { variant: 'info', dot: false, spin: true },
  save_failed: { variant: 'danger', dot: false, spin: false, icon: 'alert' },
  partial_save: { variant: 'warning', dot: false, spin: false, icon: 'alert' },
};

export default function ProjectSaveStatus({
  status = 'all_saved',
  t,
}) {
  const meta = STATUS_META[status] || STATUS_META.all_saved;
  const labels = t?.builder?.publication?.saveStatus || {};
  const label = labels[status] || status;

  return (
    <Badge
      variant={meta.variant}
      dot={meta.dot}
      role="status"
      aria-live="polite"
      title={label}
      aria-label={label}
      className="h-6 shrink-0 self-center"
    >
      {meta.spin && (
        <Loader2
          className="block size-3 shrink-0 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}

      {meta.icon === 'check' && (
        <CheckCircle2
          className="block size-3 shrink-0"
          aria-hidden="true"
        />
      )}

      {meta.icon === 'alert' && (
        <AlertTriangle
          className="block size-3 shrink-0"
          aria-hidden="true"
        />
      )}

      {label}
    </Badge>
  );
}