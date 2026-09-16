"use client";

import { useEstablishments } from "../_hooks/use-establishments";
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
import { Plus, MapPin, Eye, Pencil, Phone, Mail, Radar, Building, Building2 } from "lucide-react";
import Link from "next/link";
import { DeleteEstablishmentDialog } from "./DeleteEstablishmentDialog";
import { EstablishmentTypeBadge } from "./EstablishmentTypeBadge";

export function EstablishmentList({ clientId }: { clientId: string }) {
  const { data: establishments, isLoading } = useEstablishments(clientId);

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
              Sedes y Establecimientos
            </h3>
            {establishments && establishments.length > 0 && (
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                {establishments.length}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Ubicaciones físicas donde opera comercial u operativamente este cliente.
          </p>
        </div>
        <Link href={`/clientes/${clientId}/establecimientos/nuevo`}>
          <Button size="sm" className="gap-1.5 text-xs font-semibold shadow-xs">
            <Plus className="h-3.5 w-3.5" />
            Nueva Sede
          </Button>
        </Link>
      </div>

      {!establishments || establishments.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-10 text-center rounded-xl border border-dashed border-border/70 bg-card">
          <div className="h-10 w-10 rounded-xl bg-muted/70 flex items-center justify-center text-muted-foreground/60 mb-2">
            <Building className="h-5 w-5" />
          </div>
          <h4 className="text-sm font-semibold text-foreground mb-1">Sin sedes registradas</h4>
          <p className="text-xs text-muted-foreground max-w-sm mb-3">
            Este cliente aún no tiene ninguna sede ni sucursal operativa asociada.
          </p>
          <Link href={`/clientes/${clientId}/establecimientos/nuevo`}>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Registrar primera sede
            </Button>
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-border/60 overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent border-border/60">
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Sede / Establecimiento
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Dirección
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Contacto
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Geocerca
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-right text-muted-foreground">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {establishments.map((est) => {
                const addressText =
                  est.address?.displayName ||
                  [est.address?.addressLine1, est.address?.city, est.address?.state]
                    .filter(Boolean)
                    .join(", ") ||
                  est.locationReference ||
                  "Sin especificar";

                return (
                  <TableRow
                    key={est.id}
                    className="hover:bg-muted/20 transition-colors border-border/40"
                  >
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                          {est.isHeadquarters ? (
                            <Building2 className="h-4 w-4" />
                          ) : (
                            <MapPin className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-foreground truncate">
                              {est.name}
                            </span>
                            <EstablishmentTypeBadge isHeadquarters={est.isHeadquarters} />
                          </div>
                          {est.cadastralAccount && (
                            <p className="text-[11px] font-mono text-muted-foreground/70">
                              Cta: {est.cadastralAccount}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 max-w-xs">
                      <div className="text-xs text-muted-foreground truncate" title={addressText}>
                        {addressText}
                      </div>
                      {est.locationReference && (
                        <p className="text-[11px] text-muted-foreground/70 truncate">
                          Ref: {est.locationReference}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                        {est.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3 text-muted-foreground/70" />
                            {est.phone}
                          </span>
                        )}
                        {est.email && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3 w-3 text-muted-foreground/70" />
                            <span className="truncate max-w-[140px]">{est.email}</span>
                          </span>
                        )}
                        {!est.phone && !est.email && <span>-</span>}
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      {est.geofenceRadiusMeters && est.geofenceRadiusMeters > 0 ? (
                        <Badge
                          variant="outline"
                          className="text-[11px] font-medium gap-1 bg-primary/5 text-primary border-primary/20"
                        >
                          <Radar className="h-2.5 w-2.5" />
                          {est.geofenceRadiusMeters}m
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/clientes/${clientId}/establecimientos/${est.id}`}>
                          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
                            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                            Ver Sede
                          </Button>
                        </Link>
                        <Link
                          href={`/clientes/${clientId}/establecimientos/${est.id}/edit`}
                          title={`Editar sede ${est.name}`}
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <DeleteEstablishmentDialog
                          clientId={clientId}
                          estId={est.id}
                          estName={est.name}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
