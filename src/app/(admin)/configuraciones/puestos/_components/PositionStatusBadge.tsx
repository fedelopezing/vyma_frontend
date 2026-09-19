import { cn } from "@/lib/utils";

interface PositionStatusBadgeProps {
  isActive: boolean;
  className?: string;
}

export function PositionStatusBadge({ isActive, className }: PositionStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border transition-colors",
        isActive
          ? "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50"
          : "bg-muted/60 text-muted-foreground border-border/60 dark:bg-muted/30",
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          isActive ? "bg-emerald-500" : "bg-muted-foreground/60",
        )}
      />
      {isActive ? "Activo" : "Inactivo"}
    </span>
  );
}
