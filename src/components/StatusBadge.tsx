import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'draft' | 'scheduled' | 'active' | 'closed';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = {
    draft: 'bg-muted text-muted-foreground',
    scheduled: 'bg-warning/10 text-warning border border-warning/30',
    active: 'bg-success/10 text-success border border-success/30',
    closed: 'bg-destructive/10 text-destructive border border-destructive/30'
  };

  const labels = {
    draft: 'Draft',
    scheduled: 'Scheduled',
    active: 'Active',
    closed: 'Closed'
  };

  return (
    <span className={cn(
      "px-2.5 py-1 rounded-full text-xs font-semibold",
      styles[status]
    )}>
      {labels[status]}
    </span>
  );
}
