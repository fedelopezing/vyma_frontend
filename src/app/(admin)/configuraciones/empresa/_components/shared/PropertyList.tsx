"use client";

import React, { useState } from "react";
import { toast } from "react-toastify";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PropertyItemProps {
  label: string;
  value?: React.ReactNode;
  mono?: boolean;
  copyable?: boolean;
  copyValue?: string;
  className?: string;
  badge?: React.ReactNode;
}

export const PropertyItem: React.FC<PropertyItemProps> = ({
  label,
  value,
  mono = false,
  copyable = false,
  copyValue,
  className,
  badge,
}) => {
  const [copied, setCopied] = useState(false);

  const hasValue = value !== undefined && value !== null && value !== "";
  const displayValue = hasValue ? value : "—";
  const textToCopy = copyValue || (typeof value === "string" ? value : "");

  const handleCopy = async () => {
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      toast.info(`Copiado: ${textToCopy}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Error al copiar al portapapeles");
    }
  };

  return (
    <div className={cn("space-y-1", className)}>
      <dt className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd className="flex items-center gap-2">
        <span
          className={cn(
            "text-sm font-semibold text-foreground break-words",
            mono && "font-mono tabular-nums",
            value === undefined || value === null || value === ""
              ? "text-muted-foreground/60 font-normal"
              : ""
          )}
        >
          {displayValue}
        </span>
        {badge}
        {copyable && textToCopy && (
          <button
            type="button"
            onClick={handleCopy}
            title="Copiar valor"
            aria-label={`Copiar ${label}`}
            className="inline-flex items-center justify-center h-6 w-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-primary" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </dd>
    </div>
  );
};

export interface PropertyListProps {
  children: React.ReactNode;
  className?: string;
  columns?: 1 | 2 | 3 | 4;
}

export const PropertyList: React.FC<PropertyListProps> = ({
  children,
  className,
  columns = 3,
}) => {
  const colsClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  }[columns];

  return (
    <dl className={cn("grid gap-x-8 gap-y-5", colsClass, className)}>
      {children}
    </dl>
  );
};
