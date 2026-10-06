"use client";

import React, { useState } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SectionCard,
  StatusBadge,
  EntityEmptyState,
  RowActionsMenu,
  ConfirmDeleteDialog,
} from "./shared";
import { PayrollParameterDialog } from "./PayrollParameterDialog";
import { usePayrollTable } from "../_hooks/use-payroll-table";
import { useDeleteAction } from "../_hooks/use-delete-action";
import { deletePayrollParameter } from "../_actions";
import { PARAMETER_TYPE_LABELS, formatPayrollParameterValue } from "../_lib/payroll-formatters";
import type { PaginatedPayrollParametersResponse, PayrollParameter } from "@/@core";
import { formatDate } from "@/lib/utils";
import { Sliders, Plus, Calendar, Filter, ChevronLeft, ChevronRight, X } from "lucide-react";

interface PayrollParametersTableProps {
  initialParameters: PaginatedPayrollParametersResponse;
}

export const PayrollParametersTable: React.FC<PayrollParametersTableProps> = ({
  initialParameters,
}) => {
  const {
    page,
    setPage,
    selectedType,
    dateFrom,
    dateTo,
    dialogOpen,
    setDialogOpen,
    parameters,
    total,
    totalPages,
    refetch,
    handleTypeChange,
    handleDateFromChange,
    handleDateToChange,
  } = usePayrollTable({ initialParameters });

  const [selectedParam, setSelectedParam] = useState<PayrollParameter | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const {
    isDialogOpen: isDeleteDialogOpen,
    isPending: isDeleting,
    requestDelete,
    cancelDelete,
    confirmDelete,
  } = useDeleteAction({
    action: deletePayrollParameter,
    successMessage: "Vigencia de parámetro eliminada",
    onDeleted: () => {
      refetch();
    },
  });

  const handleOpenView = (param: PayrollParameter) => {
    setSelectedParam(param);
    setViewDialogOpen(true);
  };

  const hasActiveFilters = selectedType !== "ALL" || Boolean(dateFrom) || Boolean(dateTo);

  const handleClearFilters = () => {
    handleTypeChange("ALL");
    handleDateFromChange("");
    handleDateToChange("");
  };

  return (
    <>
      <SectionCard
        icon={<Sliders className="w-5 h-5" />}
        title="Parámetros de Nómina e Historial de Vigencias"
        description="Línea temporal de valores legales (SMLV, tasas de aporte IPS y jornadas). Los registros son inmutables."
        padded={false}
        action={
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            <span>Nueva Vigencia</span>
          </Button>
        }
      >
        {/* Barra de Filtros Unificada */}
        <div className="p-4 border-b border-border/40 bg-muted/20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-60">
                <Select value={selectedType} onValueChange={handleTypeChange}>
                  <SelectTrigger className="h-9 text-xs">
                    <Filter className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                    <SelectValue placeholder="Filtrar por parámetro" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos los parámetros</SelectItem>
                    <SelectItem value="SMLV">Salario Mínimo (SMLV)</SelectItem>
                    <SelectItem value="TASA_IPS_OBRERO">Aporte IPS Obrero</SelectItem>
                    <SelectItem value="TASA_IPS_PATRONAL">Aporte IPS Patronal</SelectItem>
                    <SelectItem value="LIMITE_HORAS_DIURNA">Límite Diurna</SelectItem>
                    <SelectItem value="LIMITE_HORAS_NOCTURNA">Límite Nocturna</SelectItem>
                    <SelectItem value="LIMITE_HORAS_MIXTA">Límite Mixta</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground shrink-0">Desde:</span>
                <DatePicker
                  value={dateFrom}
                  onChange={handleDateFromChange}
                  placeholder="Desde..."
                  className="h-9 w-40 text-xs"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground shrink-0">Hasta:</span>
                <DatePicker
                  value={dateTo}
                  onChange={handleDateToChange}
                  placeholder="Hasta..."
                  className="h-9 w-40 text-xs"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Limpiar filtros</span>
              </Button>
            )}
          </div>
        </div>

        {parameters.length === 0 ? (
          <EntityEmptyState
            icon={<Sliders className="w-6 h-6" />}
            title="Sin vigencias registradas"
            description="No se encontraron parámetros con los filtros aplicados o aún no se han configurado los valores de cálculo salarial."
            action={
              <Button
                onClick={() => setDialogOpen(true)}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar Parámetro</span>
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b border-border/40">
                  <TableHead className="font-semibold">Parámetro</TableHead>
                  <TableHead className="font-semibold">Valor Vigente</TableHead>
                  <TableHead className="font-semibold">Inicio de Vigencia</TableHead>
                  <TableHead className="font-semibold">Justificación / Decreto</TableHead>
                  <TableHead className="font-semibold">Registrado el</TableHead>
                  <TableHead className="text-right font-semibold">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parameters.map((param) => {
                  const isFuture = new Date(param.effectiveDate) > new Date();

                  return (
                    <TableRow
                      key={param.id}
                      onClick={() => handleOpenView(param)}
                      className="cursor-pointer hover:bg-muted/30 transition-colors border-b border-border/40"
                    >
                      <TableCell className="font-medium text-sm text-foreground">
                        {PARAMETER_TYPE_LABELS[param.parameterType] || param.parameterType}
                      </TableCell>
                      <TableCell className="font-semibold font-mono tabular-nums text-sm text-foreground">
                        {formatPayrollParameterValue(
                          param.parameterType,
                          param.value,
                          param.currency,
                          param.valueType,
                        )}
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                          <span className="font-mono tabular-nums">
                            {formatDate(param.effectiveDate)}
                          </span>
                          <StatusBadge
                            status={isFuture ? "upcoming" : "active"}
                            label={isFuture ? "Futura" : "Activa"}
                            showDot
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                        {param.description || "—"}
                      </TableCell>
                      <TableCell className="text-xs font-mono tabular-nums text-muted-foreground">
                        {formatDate(param.createdAt)}
                      </TableCell>
                      <TableCell
                        className="text-right"
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        <RowActionsMenu
                          onView={() => handleOpenView(param)}
                          onDelete={isFuture ? () => requestDelete(param.id) : undefined}
                          deleteLabel="Eliminar vigencia futura"
                          ariaLabel={`Acciones para ${param.parameterType}`}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Paginador */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-border/40">
            <span className="text-xs text-muted-foreground">
              Página {page} de {totalPages} ({total} registros en total)
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="gap-1 h-8"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Anterior</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="gap-1 h-8"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Dialog para Crear Nueva Vigencia */}
      <PayrollParameterDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode="create"
        onSuccess={() => {
          refetch();
        }}
      />

      {/* Dialog para Ver Detalle */}
      <PayrollParameterDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        parameter={selectedParam}
        mode="view"
      />

      {/* Diálogo de Confirmación para Borrado de Vigencia Futura */}
      <ConfirmDeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => !open && cancelDelete()}
        title="¿Eliminar vigencia futura?"
        description="Esta vigencia programada se eliminará y no entrará en vigor. Los parámetros ya vigentes o pasados no se verán alterados."
        isPending={isDeleting}
        onConfirm={confirmDelete}
      />
    </>
  );
};
