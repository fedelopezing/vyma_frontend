"use client";

import { AlertCircle } from "lucide-react";

interface ClientFormErrorSummaryProps {
  totalErrorsCount: number;
  isEditing?: boolean;
}

export function ClientFormErrorSummary({
  totalErrorsCount,
  isEditing = false,
}: ClientFormErrorSummaryProps) {
  if (totalErrorsCount === 0) return null;

  return (
    <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm flex items-start gap-3 mt-6">
      <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
      <div className="space-y-1">
        <p className="font-semibold">
          No se puede {isEditing ? "actualizar" : "crear"} el cliente. Hay {totalErrorsCount}{" "}
          {totalErrorsCount === 1
            ? "campo obligatorio pendiente"
            : "campos obligatorios pendientes"}
          .
        </p>
      </div>
    </div>
  );
}
