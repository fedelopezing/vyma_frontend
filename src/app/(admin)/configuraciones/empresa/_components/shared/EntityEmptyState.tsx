import React from "react";
import { cn } from "@/lib/utils";

export interface EntityEmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  variant?: "default" | "onboarding";
  className?: string;
}

export const EntityEmptyState: React.FC<EntityEmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  variant = "default",
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-xl",
        variant === "onboarding"
          ? "border border-dashed border-border/80 bg-muted/20"
          : "py-12",
        className
      )}
    >
      <div className="w-12 h-12 rounded-full bg-muted/60 border border-border/40 flex items-center justify-center text-muted-foreground mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-foreground tracking-tight mb-1">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      {action && <div className="flex items-center gap-3">{action}</div>}
    </div>
  );
};
