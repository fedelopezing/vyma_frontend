"use client";

import { Loader2, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { TaxpayerLookupResponse } from "@/@core";

interface TaxpayerStatusBadgeProps {
  isLookingUp: boolean;
  taxpayerData?: TaxpayerLookupResponse;
  isLookupError: boolean;
}

export function TaxpayerStatusBadge({
  isLookingUp,
  taxpayerData,
  isLookupError,
}: TaxpayerStatusBadgeProps) {
  if (isLookingUp) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5 animate-pulse">
        <Loader2 className="h-3 w-3 animate-spin text-primary" />
        <span>Consultando padrón DNIT...</span>
      </div>
    );
  }

  if (taxpayerData?.found) {
    return (
      <div className="flex items-center gap-1.5 text-xs mt-1.5">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
        <span
          className={`font-medium ${
            taxpayerData.status === "ACTIVO"
              ? "text-emerald-600 dark:text-emerald-400"
              : taxpayerData.status === "SUSPENDIDO"
                ? "text-amber-600 dark:text-amber-400"
                : "text-destructive"
          }`}
        >
          {taxpayerData.status}
        </span>
        <span className="text-muted-foreground">·</span>
        <span className="text-muted-foreground">
          {taxpayerData.taxpayerType === "PERSONA_JURIDICA" ? "Persona Jurídica" : "Persona Física"}
        </span>
        {taxpayerData.fromCache && <span className="text-muted-foreground/60 italic">(caché)</span>}
      </div>
    );
  }

  if (taxpayerData?.manualEntryRequired) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 mt-1.5">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>No registrado en DNIT · ingresa manualmente</span>
      </div>
    );
  }

  if (isLookupError) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5">
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        <span>Error de consulta · continúa manualmente</span>
      </div>
    );
  }

  return null;
}
