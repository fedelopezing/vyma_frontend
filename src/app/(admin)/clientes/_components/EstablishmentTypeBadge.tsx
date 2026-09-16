"use client";

import { Badge } from "@/components/ui/badge";
import { Building2, Store } from "lucide-react";
import { cn } from "@/lib/utils";

interface EstablishmentTypeBadgeProps {
  isHeadquarters: boolean;
  className?: string;
  showIcon?: boolean;
}

export function EstablishmentTypeBadge({
  isHeadquarters,
  className,
  showIcon = true,
}: EstablishmentTypeBadgeProps) {
  if (isHeadquarters) {
    return (
      <Badge
        variant="outline"
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold tracking-wide",
          "bg-primary/10 text-primary border-primary/30 shadow-xs",
          className,
        )}
      >
        {showIcon && <Building2 className="h-3 w-3 text-primary shrink-0" />}
        <span>Casa Matriz</span>
      </Badge>
    );
  }

  return (
    <Badge
      variant="secondary"
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium",
        "bg-secondary/80 text-muted-foreground border border-border/40",
        className,
      )}
    >
      {showIcon && <Store className="h-3 w-3 text-muted-foreground/80 shrink-0" />}
      <span>Sucursal</span>
    </Badge>
  );
}
