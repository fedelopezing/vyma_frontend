"use client";

import { useRepresentatives } from "../_hooks/use-representatives";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, UserCircle, Edit } from "lucide-react";
import { formatNationalId } from "../../personal/_lib/formatters";
import Link from "next/link";
import { DeleteRepresentativeDialog } from "./DeleteRepresentativeDialog";

export function RepresentativeList({ clientId }: { clientId: string }) {
  const { data: representatives, isLoading } = useRepresentatives(clientId);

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
          <h3 className="text-lg font-medium">Representantes Legales</h3>
          <p className="text-sm text-muted-foreground">
            Personas autorizadas para actuar en nombre de la empresa.
          </p>
        </div>
        <Link href={`/clientes/${clientId}/representantes/nuevo`}>
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Agregar Representante
          </Button>
        </Link>
      </div>

      {!representatives || representatives.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-center border rounded-lg bg-muted/20 border-dashed">
          <UserCircle className="h-10 w-10 text-muted-foreground/50 mb-3" />
          <h4 className="text-sm font-medium mb-1">Sin representantes</h4>
          <p className="text-xs text-muted-foreground max-w-[250px]">
            No hay representantes legales registrados para este cliente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {representatives.map((rep) => (
            <div
              key={rep.id}
              className="border border-border/50 rounded-lg p-4 bg-card shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold border border-primary/20">
                    {rep.firstName[0]}
                    {rep.lastName[0]}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm leading-none mb-1">
                      {rep.firstName} {rep.lastName}
                    </h4>
                    <p className="text-xs text-muted-foreground font-mono">
                      {rep.documentType}: {formatNationalId(rep.documentNumber)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Link href={`/clientes/${clientId}/representantes/${rep.id}/edit`}>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <DeleteRepresentativeDialog
                    clientId={clientId}
                    repId={rep.id}
                    repName={`${rep.firstName} ${rep.lastName}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs border-t border-border/40 pt-3">
                <div>
                  <span className="text-muted-foreground block mb-0.5">Rol / Cargo</span>
                  <span className="font-medium">{rep.role}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-0.5">Profesión</span>
                  <span className="font-medium">{rep.profession || "-"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
