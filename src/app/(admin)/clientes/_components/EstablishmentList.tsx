"use client";

import { useEstablishments } from "../_hooks/use-establishments";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, MapPin, Edit, Eye } from "lucide-react";
import Link from "next/link";
import { DeleteEstablishmentDialog } from "./DeleteEstablishmentDialog";
import { Badge } from "@/components/ui/badge";

export function EstablishmentList({ clientId }: { clientId: string }) {
  const { data: establishments, isLoading } = useEstablishments(clientId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-24 w-full rounded-md" />
        <Skeleton className="h-24 w-full rounded-md" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Sedes / Establecimientos</h3>
          <p className="text-sm text-muted-foreground">Lugares físicos donde opera el cliente.</p>
        </div>
        <Link href={`/clientes/${clientId}/establecimientos/nuevo`}>
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Agregar Sede
          </Button>
        </Link>
      </div>

      {!establishments || establishments.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-center border rounded-lg bg-muted/20 border-dashed">
          <MapPin className="h-10 w-10 text-muted-foreground/50 mb-3" />
          <h4 className="text-sm font-medium mb-1">Sin establecimientos</h4>
          <p className="text-xs text-muted-foreground max-w-[250px]">
            No hay sedes operativas registradas para este cliente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {establishments.map((est) => (
            <div
              key={est.id}
              className="border border-border/50 rounded-lg p-4 bg-card shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mt-1">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-base leading-none">{est.name}</h4>
                    {est.isHeadquarters && (
                      <Badge
                        variant="outline"
                        className="text-[10px] uppercase bg-primary/5 text-primary border-primary/20"
                      >
                        Sede Central
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {est.address || "Dirección no especificada"}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    {est.email && <span>{est.email}</span>}
                    {est.phone && <span>{est.phone}</span>}
                    {est.latitude && est.longitude && (
                      <span className="text-primary/80">Geocerca: {est.geofenceRadiusMeters}m</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 self-end md:self-center">
                <Link href={`/clientes/${clientId}/establecimientos/${est.id}`}>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Eye className="h-4 w-4" />
                    Detalle
                  </Button>
                </Link>
                <Link href={`/clientes/${clientId}/establecimientos/${est.id}/edit`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                    <Edit className="h-4 w-4" />
                  </Button>
                </Link>
                <DeleteEstablishmentDialog clientId={clientId} estId={est.id} estName={est.name} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
