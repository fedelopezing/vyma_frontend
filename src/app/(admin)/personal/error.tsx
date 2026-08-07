"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-6 text-center space-y-4">
      <div className="rounded-full bg-destructive/10 p-3">
        <AlertCircle className="h-10 w-10 text-destructive" />
      </div>
      <h2 className="text-xl font-bold">Algo salió mal</h2>
      <p className="text-muted-foreground max-w-md">
        Hubo un error al intentar cargar los datos del módulo de personal. Por favor, intenta
        nuevamente.
      </p>
      <Button onClick={() => reset()} variant="outline" className="mt-4">
        Reintentar
      </Button>
    </div>
  );
}
