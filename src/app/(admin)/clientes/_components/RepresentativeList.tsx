"use client";

import { useRepresentatives } from "../_hooks/use-representatives";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, UserCircle, Pencil } from "lucide-react";
import { formatNationalId } from "../../personal/_lib/formatters";
import { capitalize } from "@/lib";
import Link from "next/link";
import { DeleteRepresentativeDialog } from "./DeleteRepresentativeDialog";

export function RepresentativeList({ clientId }: { clientId: string }) {
  const { data: representatives, isLoading } = useRepresentatives(clientId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48 rounded-md" />
          <Skeleton className="h-9 w-32 rounded-md" />
        </div>
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold tracking-tight text-foreground">
              Representantes Legales
            </h3>
            {representatives && representatives.length > 0 && (
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                {representatives.length}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Personas autorizadas para actuar en nombre de la empresa.
          </p>
        </div>
        <Link href={`/clientes/${clientId}/representantes/nuevo`}>
          <Button size="sm" className="gap-1.5 text-xs font-semibold shadow-xs">
            <Plus className="h-3.5 w-3.5" />
            Agregar Representante
          </Button>
        </Link>
      </div>

      {!representatives || representatives.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-10 text-center rounded-xl border border-dashed border-border/70 bg-card">
          <div className="h-10 w-10 rounded-xl bg-muted/70 flex items-center justify-center text-muted-foreground/60 mb-2">
            <UserCircle className="h-5 w-5" />
          </div>
          <h4 className="text-sm font-semibold text-foreground mb-1">
            Sin representantes registrados
          </h4>
          <p className="text-xs text-muted-foreground max-w-sm mb-3">
            No hay representantes legales registrados para este cliente.
          </p>
          <Link href={`/clientes/${clientId}/representantes/nuevo`}>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Agregar primer representante
            </Button>
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-border/60 overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent border-border/60">
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Representante
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Documento
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Rol / Cargo
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Profesión
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-right text-muted-foreground">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {representatives.map((rep) => (
                <TableRow
                  key={rep.id}
                  className="hover:bg-muted/20 transition-colors border-border/40"
                >
                  <TableCell className="py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20 shrink-0">
                        {rep.firstName[0]}
                        {rep.lastName[0]}
                      </div>
                      <span className="font-semibold text-sm text-foreground">
                        {capitalize(`${rep.firstName} ${rep.lastName}`)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <span className="text-xs font-mono font-medium text-foreground">
                      {rep.documentType}: {formatNationalId(rep.documentNumber)}
                    </span>
                  </TableCell>
                  <TableCell className="py-3">
                    <Badge
                      variant="outline"
                      className="text-xs font-semibold bg-muted/40 uppercase"
                    >
                      {rep.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3 text-xs text-muted-foreground">
                    {rep.profession || "-"}
                  </TableCell>
                  <TableCell className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/clientes/${clientId}/representantes/${rep.id}/edit`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted"
                          title="Editar representante"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                      <DeleteRepresentativeDialog
                        clientId={clientId}
                        repId={rep.id}
                        repName={capitalize(`${rep.firstName} ${rep.lastName}`)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
