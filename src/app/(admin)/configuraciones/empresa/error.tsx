"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, RotateCcw, LayoutDashboard } from "lucide-react";

interface EmpresaErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function EmpresaError({ error, reset }: EmpresaErrorProps) {
  return (
    <div className="flex min-h-[55vh] w-full flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md rounded-xl border border-destructive/20 bg-destructive/5 p-8 shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Error al cargar la configuración de la empresa
        </h2>
        <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
          {error.message ||
            "No se pudieron sincronizar los datos patronales, vigencias o comprobantes de la empresa."}
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button variant="default" onClick={reset} className="w-full sm:w-auto gap-2">
            <RotateCcw className="h-4 w-4" />
            <span>Reintentar</span>
          </Button>
          <Button variant="outline" asChild className="w-full sm:w-auto gap-2">
            <Link href="/dashboard">
              <LayoutDashboard className="h-4 w-4" />
              <span>Ir al Dashboard</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
