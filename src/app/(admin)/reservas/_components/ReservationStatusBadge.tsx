"use client";

import * as React from "react";
import type { ReservationStatus } from "@/@core";
import { STATUS_LABELS, STATUS_BADGE_CLASSES } from "../_types";

interface ReservationStatusBadgeProps {
  status: ReservationStatus;
  className?: string;
  showDot?: boolean;
}

export function ReservationStatusBadge({
  status,
  className = "",
  showDot = true,
}: ReservationStatusBadgeProps) {
  const config = STATUS_BADGE_CLASSES[status] ?? {
    bg: "bg-muted/60",
    text: "text-muted-foreground",
    border: "border-border/60",
    dot: "bg-muted-foreground/60",
  };

  const label = STATUS_LABELS[status] ?? status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border select-none transition-all duration-200 ease-in-out ${config.bg} ${config.text} ${config.border} ${className}`}
    >
      {showDot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${config.dot} shrink-0`}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  );
}
