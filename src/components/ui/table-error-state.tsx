"use client";

import { AlertTriangle, type LucideIcon } from "lucide-react";

export interface TableErrorStateProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
}

export function TableErrorState({
  title = "Error al cargar los datos",
  description = "Por favor, intenta recargar la página o contacta al soporte si el problema persiste.",
  icon: Icon = AlertTriangle,
}: TableErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center rounded-xl border border-destructive/20 bg-destructive/5">
      <Icon className="w-10 h-10 text-destructive/40" />
      <p className="text-sm font-medium text-destructive">{title}</p>
      <p className="text-xs text-muted-foreground max-w-xs">{description}</p>
    </div>
  );
}
