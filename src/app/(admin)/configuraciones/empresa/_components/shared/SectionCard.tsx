import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface SectionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  padded?: boolean;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  icon,
  title,
  description,
  action,
  children,
  className,
  contentClassName,
  padded = true,
}) => {
  return (
    <Card className={cn("border border-border/80 shadow-xs", className)}>
      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0 flex items-center justify-center">
              {icon}
            </div>
            <div>
              <CardTitle className="text-lg font-semibold tracking-tight">
                {title}
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground mt-0.5">
                {description}
              </CardDescription>
            </div>
          </div>
          {action && <div className="shrink-0 self-start sm:self-center">{action}</div>}
        </div>
      </CardHeader>
      {children && (
        <CardContent className={cn(padded ? "p-6" : "p-0", contentClassName)}>
          {children}
        </CardContent>
      )}
    </Card>
  );
};
