"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Clock, Sparkles, SlidersHorizontal, Eye } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib";

import { useServices } from "../_hooks/use-services";
import { ServiceStatusBadge } from "./ServiceStatusBadge";
import { DeleteServiceDialog } from "./DeleteServiceDialog";
import type { Service } from "@/@core";

interface ServicesTableProps {
  initialServices?: Service[];
}

export function ServicesTable({ initialServices }: ServicesTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const queryParams = useMemo(() => {
    return {
      name: searchTerm.trim() ? searchTerm.trim() : undefined,
      isActive: statusFilter === "ACTIVE" ? true : statusFilter === "INACTIVE" ? false : undefined,
    };
  }, [searchTerm, statusFilter]);

  const { data: services, isLoading, isError } = useServices(queryParams);

  const displayServices = services ?? initialServices ?? [];

  return (
    <div className="space-y-4">
      {/* Barra de Filtros y Acciones */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between bg-card p-4 rounded-xl border border-border/50 shadow-sm">
        <div className="flex flex-1 flex-col sm:flex-row gap-3 sm:items-center">
          {/* Input de Búsqueda */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar servicio por nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 bg-background/50 focus:bg-background transition-colors"
            />
          </div>

          {/* Filtro por Estado */}
          <Select
            value={statusFilter}
            onValueChange={(val) => setStatusFilter(val as "ALL" | "ACTIVE" | "INACTIVE")}
          >
            <SelectTrigger className="w-[170px] h-10 bg-background/50">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
                <SelectValue placeholder="Estado" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los estados</SelectItem>
              <SelectItem value="ACTIVE">Solo Activos</SelectItem>
              <SelectItem value="INACTIVE">Solo Inactivos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Botón de Creación */}
        <Link href="/configuraciones/servicios/nuevo">
          <Button className="h-10 font-medium gap-2 shadow-sm transition-all hover:shadow w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Nuevo Servicio
          </Button>
        </Link>
      </div>

      {/* Tabla Principal */}
      <div className="rounded-xl border border-border/50 bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="w-[400px]">Servicio</TableHead>
              <TableHead>Duración</TableHead>
              <TableHead>Precio Sugerido</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right pr-6">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && !services ? (
              // Skeletons de carga
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/40">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-9 w-9 rounded-lg" />
                      <div className="space-y-1.5 flex-1">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-3 w-60" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Skeleton className="h-8 w-16 ml-auto rounded-md" />
                  </TableCell>
                </TableRow>
              ))
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={5} className="h-40 text-center text-muted-foreground">
                  Ocurrió un error al cargar el catálogo de servicios. Por favor, intenta de nuevo.
                </TableCell>
              </TableRow>
            ) : displayServices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto py-8">
                    <div className="h-12 w-12 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <p className="text-base font-medium text-foreground">
                      No se encontraron servicios
                    </p>
                    <p className="text-sm text-muted-foreground text-center">
                      {searchTerm || statusFilter !== "ALL"
                        ? "Prueba cambiando los filtros de búsqueda para encontrar los servicios deseados."
                        : "Aún no has registrado ningún servicio en el catálogo de tu organización."}
                    </p>
                    {searchTerm || statusFilter !== "ALL" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSearchTerm("");
                          setStatusFilter("ALL");
                        }}
                        className="mt-2"
                      >
                        Limpiar filtros
                      </Button>
                    ) : (
                      <Link href="/configuraciones/servicios/nuevo" className="mt-2">
                        <Button size="sm" className="gap-1.5">
                          <Plus className="h-3.5 w-3.5" />
                          Crear el primer servicio
                        </Button>
                      </Link>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              displayServices.map((service) => (
                <TableRow
                  key={service.id}
                  className="border-border/40 hover:bg-muted/20 transition-colors"
                >
                  {/* Nombre y Descripción */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/configuraciones/servicios/${service.id}`}
                          className="font-semibold text-foreground text-sm truncate max-w-[340px] hover:text-primary transition-colors block"
                        >
                          {service.name}
                        </Link>
                        <p
                          className="text-xs text-muted-foreground truncate max-w-[340px]"
                          title={service.description}
                        >
                          {service.description || "Sin descripción"}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Duración */}
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground font-mono">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{service.durationMinutes} min</span>
                    </div>
                  </TableCell>

                  {/* Precio Base */}
                  <TableCell>
                    <span className="font-semibold text-sm text-foreground tabular-nums">
                      {formatCurrency(service.price, "PYG")}
                    </span>
                  </TableCell>

                  {/* Estado */}
                  <TableCell>
                    <ServiceStatusBadge isActive={service.isActive} />
                  </TableCell>

                  {/* Acciones */}
                  <TableCell className="text-right pr-6">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/configuraciones/servicios/${service.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                          title="Ver detalle del servicio"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/configuraciones/servicios/${service.id}/editar`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                          title="Editar servicio"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <DeleteServiceDialog serviceId={service.id} serviceName={service.name} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
