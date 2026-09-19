"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Briefcase, SlidersHorizontal, Sparkles } from "lucide-react";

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

import { usePositions } from "../_hooks/use-positions";
import { PositionStatusBadge } from "./PositionStatusBadge";
import { DeletePositionDialog } from "./DeletePositionDialog";
import type { Position } from "@/@core";

interface PositionsTableProps {
  initialPositions?: Position[];
}

export function PositionsTable({ initialPositions }: PositionsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const queryParams = useMemo(() => {
    return {
      search: searchTerm.trim() ? searchTerm.trim() : undefined,
      isActive: statusFilter === "ACTIVE" ? true : statusFilter === "INACTIVE" ? false : undefined,
    };
  }, [searchTerm, statusFilter]);

  const { data: positions, isLoading, isError } = usePositions(queryParams);

  const displayPositions = positions ?? initialPositions ?? [];

  return (
    <div className="space-y-4">
      {/* Barra de Filtros y Acciones */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between bg-card p-4 rounded-xl border border-border/50 shadow-sm">
        <div className="flex flex-1 flex-col sm:flex-row gap-3 sm:items-center">
          {/* Input de Búsqueda */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar cargo por nombre o descripción..."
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
        <Link href="/configuraciones/puestos/nuevo">
          <Button className="h-10 font-medium gap-2 shadow-sm transition-all hover:shadow w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Nuevo Cargo
          </Button>
        </Link>
      </div>

      {/* Tabla Principal */}
      <div className="rounded-xl border border-border/50 bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="w-[320px]">Cargo / Denominación</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead className="w-[140px]">Estado</TableHead>
              <TableHead className="text-right pr-6 w-[120px]">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && !positions ? (
              // Skeletons de carga
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i} className="border-border/40">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-lg" />
                      <Skeleton className="h-4 w-36" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-64" />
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
                <TableCell colSpan={4} className="h-36 text-center text-muted-foreground">
                  Ocurrió un error al cargar los puestos de trabajo. Por favor, intenta de nuevo.
                </TableCell>
              </TableRow>
            ) : displayPositions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto py-8">
                    <div className="h-12 w-12 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <p className="text-base font-medium text-foreground">
                      No se encontraron cargos
                    </p>
                    <p className="text-sm text-muted-foreground text-center">
                      {searchTerm || statusFilter !== "ALL"
                        ? "Prueba cambiando los filtros de búsqueda para encontrar los cargos deseados."
                        : "Aún no has registrado ningún puesto o cargo laboral en tu organización."}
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
                      <Link href="/configuraciones/puestos/nuevo" className="mt-2">
                        <Button size="sm" className="gap-2">
                          <Plus className="h-4 w-4" />
                          Crear primer cargo
                        </Button>
                      </Link>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              displayPositions.map((position) => (
                <TableRow
                  key={position.id}
                  className="hover:bg-muted/40 transition-colors border-border/40"
                >
                  {/* Nombre con icono */}
                  <TableCell className="font-medium text-foreground">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <span className="truncate">{position.name}</span>
                    </div>
                  </TableCell>

                  {/* Descripción */}
                  <TableCell className="text-sm text-muted-foreground max-w-md">
                    <span className="line-clamp-2">
                      {position.description ? position.description : "—"}
                    </span>
                  </TableCell>

                  {/* Estado */}
                  <TableCell>
                    <PositionStatusBadge isActive={position.isActive} />
                  </TableCell>

                  {/* Acciones */}
                  <TableCell className="text-right pr-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/configuraciones/puestos/${position.id}/editar`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          title="Editar cargo"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>

                      <DeletePositionDialog
                        positionId={position.id}
                        positionName={position.name}
                      />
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
