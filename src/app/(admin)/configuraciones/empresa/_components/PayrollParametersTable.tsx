"use client";

import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PayrollParameterDialog } from "./PayrollParameterDialog";
import { usePayrollTable } from "../_hooks/use-payroll-table";
import {
  PARAMETER_TYPE_LABELS,
  formatPayrollParameterValue,
} from "../_lib/payroll-formatters";
import type { PaginatedPayrollParametersResponse } from "@/@core";
import { formatDate } from "@/lib/utils";
import { Sliders, Plus, Calendar, Filter, ChevronLeft, ChevronRight } from "lucide-react";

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

  return (
    <>
      <Card className="border border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/40 pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-md bg-primary/10 text-primary">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-semibold">
                  Parámetros de Nómina e Historial de Vigencias
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                  Línea temporal de valores legales (SMLV, tasas de aporte IPS y jornadas). Los registros son inmutables.
                </CardDescription>
              </div>
            </div>
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              <span>Nueva Vigencia</span>
            </Button>
          </div>

          {/* Filtros */}
          <div className="pt-4 flex flex-wrap items-center gap-3">
            <div className="w-56">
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

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Desde:</span>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => handleDateFromChange(e.target.value)}
                className="h-9 text-xs w-36"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Hasta:</span>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => handleDateToChange(e.target.value)}
                className="h-9 text-xs w-36"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {parameters.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-muted/60 flex items-center justify-center mx-auto mb-3 text-muted-foreground">
                <Sliders className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold mb-1">Sin vigencias registradas</h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                No se encontraron parámetros con los filtros aplicados.
              </p>
              <Button onClick={() => setDialogOpen(true)} variant="outline" size="sm" className="gap-2">
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar Parámetro</span>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parámetro</TableHead>
                  <TableHead>Valor Vigente</TableHead>
                  <TableHead>Inicio de Vigencia</TableHead>
                  <TableHead>Justificación / Decreto</TableHead>
                  <TableHead>Registrado el</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parameters.map((param) => {
                  const isFuture = new Date(param.effectiveDate) > new Date();

                  return (
                    <TableRow key={param.id}>
                      <TableCell className="font-medium text-sm">
                        {PARAMETER_TYPE_LABELS[param.parameterType] || param.parameterType}
                      </TableCell>
                      <TableCell className="font-semibold text-sm">
                        {formatPayrollParameterValue(param.parameterType, param.value, param.currency)}
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>{formatDate(param.effectiveDate)}</span>
                          {isFuture ? (
                            <Badge variant="outline" className="border-sky-500/30 text-sky-600 bg-sky-500/10 text-[10px]">
                              Futura
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 bg-emerald-500/10 text-[10px]">
                              Activa
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {param.description || "-"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(param.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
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
        </CardContent>
      </Card>

      <PayrollParameterDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={() => {
          refetch();
        }}
      />
    </>
  );
};
