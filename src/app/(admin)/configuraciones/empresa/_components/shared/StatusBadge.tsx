import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type StatusVariant = "active" | "upcoming" | "expiring" | "expired" | "neutral";

export interface StatusBadgeProps {
  status: StatusVariant;
  label: React.ReactNode;
  icon?: React.ReactNode;
  showDot?: boolean;
  className?: string;
}

const variantStyles: Record<StatusVariant, { badge: string; dot: string }> = {
  active: {
    badge: "border-success/30 text-success bg-success/10",
    dot: "bg-success",
  },
  upcoming: {
    badge: "border-info/30 text-info bg-info/10",
    dot: "bg-info",
  },
  expiring: {
    badge: "border-warning/30 text-warning bg-warning/10",
    dot: "bg-warning",
  },
  expired: {
    badge: "border-destructive/30 text-destructive bg-destructive/10",
    dot: "bg-destructive",
  },
  neutral: {
    badge: "border-border text-muted-foreground bg-muted/40",
    dot: "bg-muted-foreground",
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  icon,
  showDot = false,
  className,
}) => {
  const styles = variantStyles[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full transition-colors",
        styles.badge,
        className
      )}
    >
      {icon}
      {showDot && !icon && (
        <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", styles.dot)} />
      )}
      <span>{label}</span>
    </Badge>
  );
};
