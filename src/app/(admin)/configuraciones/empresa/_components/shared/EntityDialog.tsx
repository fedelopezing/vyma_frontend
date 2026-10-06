"use client";

import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface EntityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl";
}

const maxWidthMap = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
};

export const EntityDialog: React.FC<EntityDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  icon,
  children,
  className,
  maxWidth = "lg",
}) => {
  // Safeguard: Ensure body pointer-events is never left stuck on 'none' when closing
  useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => {
        if (typeof document !== "undefined" && document.body.style.pointerEvents === "none") {
          document.body.style.pointerEvents = "";
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined" && document.body.style.pointerEvents === "none") {
        document.body.style.pointerEvents = "";
      }
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-w-[95vw] p-0 overflow-hidden gap-0 rounded-xl border-border/80 shadow-lg",
          maxWidthMap[maxWidth],
          className
        )}
      >
        <DialogHeader className="p-6 pb-4 border-b border-border/40 text-left">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0 flex items-center justify-center">
                {icon}
              </div>
            )}
            <div>
              <DialogTitle className="text-lg font-semibold tracking-tight">
                {title}
              </DialogTitle>
              {description && (
                <DialogDescription className="text-sm text-muted-foreground mt-0.5">
                  {description}
                </DialogDescription>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 max-h-[78vh] overflow-y-auto">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
};
