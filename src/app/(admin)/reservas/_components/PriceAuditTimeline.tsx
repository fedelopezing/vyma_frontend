"use client";

import * as React from "react";
import { History, ArrowRight, ShieldAlert } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { formatCurrency } from "@/lib";
import { useReservationAudit } from "../_hooks";
import { PRICE_OVERRIDE_MOTIVE_LABELS } from "../_types";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReservationPriceAudit } from "@/@core";

interface PriceAuditTimelineProps {
  reservationId: string;
  currency?: string;
  initialLogs?: ReservationPriceAudit[];
}

export function PriceAuditTimeline({
  reservationId,
  currency = "PYG",
  initialLogs,
}: PriceAuditTimelineProps) {
  const { data: logs, isLoading } = useReservationAudit(reservationId);
  const auditLogs = logs ?? initialLogs ?? [];

  if (isLoading && !auditLogs.length) {
    return (
      <div className="space-y-3 p-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (!auditLogs.length) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center rounded-lg border border-border/40 bg-card/30">
        <History className="h-8 w-8 text-muted-foreground/50 mb-2" />
        <p className="text-sm font-medium text-muted-foreground">
          Sin ajustes de tarifa registrados
        </p>
        <p className="text-xs text-muted-foreground/70 mt-0.5">
          El precio efectivo actual corresponde a la tarifa base original del servicio.
        </p>
      </div>
    );
  }

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-border/60">
      {auditLogs.map((log) => {
        const isDiscount = log.priceAfter < log.priceBefore;
        const motiveLabel = PRICE_OVERRIDE_MOTIVE_LABELS[log.motive] || log.motive;
        const formattedDate = format(new Date(log.createdAt), "d 'de' MMM yyyy, HH:mm 'hs'", {
          locale: es,
        });

        return (
          <div key={log.id} className="relative group">
            {/* Timeline node icon */}
            <div className="absolute -left-6 top-1 flex items-center justify-center h-5 w-5 rounded-full bg-background border-2 border-primary ring-4 ring-background">
              <div className="h-1.5 w-1.5 rounded-full bg-primary" />
            </div>

            <div className="rounded-lg border border-border/50 bg-card/60 p-3.5 transition-all duration-200 hover:border-border hover:shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-secondary text-secondary-foreground border border-border/50">
                  {motiveLabel}
                </span>
                <span
                  className="text-[11px] text-muted-foreground font-mono"
                  suppressHydrationWarning
                >
                  {formattedDate}
                </span>
              </div>

              {/* Price comparison */}
              <div className="mt-2.5 flex items-center gap-2 text-sm">
                <span className="text-muted-foreground line-through font-mono">
                  {formatCurrency(log.priceBefore, currency)}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                <span
                  className={`font-semibold font-mono ${
                    isDiscount ? "text-emerald-500 dark:text-emerald-400" : "text-amber-500"
                  }`}
                >
                  {formatCurrency(log.priceAfter, currency)}
                </span>
              </div>

              {/* Notes */}
              {log.notes && (
                <p className="mt-2 text-xs text-muted-foreground/90 italic bg-muted/40 p-2 rounded border border-border/30">
                  &ldquo;{log.notes}&rdquo;
                </p>
              )}

              <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground/60">
                <ShieldAlert className="h-3 w-3" />
                <span>Auditoría inmutable registrada por usuario #{log.performedByUserId}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
