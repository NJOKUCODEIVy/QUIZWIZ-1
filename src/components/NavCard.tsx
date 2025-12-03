import { ChevronRight, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavCardProps {
  icon: LucideIcon;
  iconColor?: string;
  title: string;
  description: string;
  onClick: () => void;
  badge?: string;
  badgeVariant?: 'default' | 'success' | 'warning' | 'destructive';
}

export function NavCard({ 
  icon: Icon, 
  iconColor = 'bg-primary', 
  title, 
  description, 
  onClick,
  badge,
  badgeVariant = 'default'
}: NavCardProps) {
  const badgeColors = {
    default: 'bg-secondary text-secondary-foreground',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    destructive: 'bg-destructive/10 text-destructive'
  };

  return (
    <button
      onClick={onClick}
      className="nav-card w-full text-left group"
    >
      <div className={cn(
        "w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110",
        iconColor
      )}>
        <Icon className="w-6 h-6 text-primary-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-foreground truncate">{title}</h3>
          {badge && (
            <span className={cn(
              "text-xs px-2 py-0.5 rounded-full font-medium",
              badgeColors[badgeVariant]
            )}>
              {badge}
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground truncate">{description}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
    </button>
  );
}
