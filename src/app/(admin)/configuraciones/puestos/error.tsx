"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function PuestosError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error en módulo Puestos:", error);
  }, [error]);

  return (
    <div className="flex h-[50vh] w-full flex-col items-center justify-center space-y-4 p-8 text-center border rounded-xl bg-destructive/5">
      <div className="rounded-full bg-destructive/10 p-3">
        <AlertCircle className="h-8 w-8 text-destructive" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold tracking-tight">
          Ocurrió un error en el módulo de Puestos
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          No pudimos procesar o cargar los datos de puestos laborales. Por favor, intenta de nuevo o
          contacta al administrador del sistema.
        </p>
      </div>
      <Button variant="outline" onClick={reset} className="mt-4">
        Intentar de nuevo
      </Button>
    </div>
  );
}
