"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  CalendarCheck2,
  MoreHorizontal,
  Eye,
  UserPlus,
  Trash2,
  FilterX,
  Clock,
  Loader2,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TablePagination } from "@/components/ui/table-pagination";
import { TableEmptyState } from "@/components/ui/table-empty-state";
import { ReservationStatusBadge } from "./ReservationStatusBadge";
import { AssignStaffDialog } from "./AssignStaffDialog";
import { useReservations } from "../_hooks";
import { deleteReservation } from "../_actions";
import { formatCurrency, toStartOfDayIso, toEndOfDayIso } from "@/lib";
import { RESERVATION_STATUSES, STATUS_LABELS } from "../_types";
import type {
  PaginatedReservations,
  Reservation,
  ReservationStatus,
  ReservationQueryParams,
} from "@/@core";

interface ReservationsTableProps {
  initialData: PaginatedReservations;
}

export function ReservationsTable({ initialData }: ReservationsTableProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Filters & Pagination State
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(10);
  const [status, setStatus] = React.useState<ReservationStatus | "ALL">("ALL");
  const [scheduledAtFrom, setScheduledAtFrom] = React.useState("");
  const [scheduledAtTo, setScheduledAtTo] = React.useState("");

  // Dialogs
  const [assignDialogOpen, setAssignDialogOpen] = React.useState(false);
  const [selectedForAssign, setSelectedForAssign] = React.useState<Reservation | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedForDelete, setSelectedForDelete] = React.useState<Reservation | null>(null);
  const [isDeleting, startDeleteTransition] = React.useTransition();

  const queryParams: ReservationQueryParams = React.useMemo(() => {
    return {
      page,
      limit,
      status: status === "ALL" ? undefined : status,
      scheduledAtFrom: toStartOfDayIso(scheduledAtFrom),
      scheduledAtTo: toEndOfDayIso(scheduledAtTo),
    };
  }, [page, limit, status, scheduledAtFrom, scheduledAtTo]);

  const { data, isFetching } = useReservations(queryParams, initialData);

  const reservations = data?.data || [];
  const total = data?.meta?.total ?? data?.total ?? reservations.length;

  const handleResetFilters = () => {
    setStatus("ALL");
    setScheduledAtFrom("");
    setScheduledAtTo("");
    setPage(1);
  };

  const hasActiveFilters = status !== "ALL" || scheduledAtFrom !== "" || scheduledAtTo !== "";

  const handleDelete = () => {
    if (!selectedForDelete) return;

    startDeleteTransition(async () => {
      const res = await deleteReservation(selectedForDelete.id);
      if (res.success) {
        toast.success(`Reserva ${selectedForDelete.publicRef} eliminada`);
        queryClient.invalidateQueries({ queryKey: ["reservations"] });
        setDeleteDialogOpen(false);
        setSelectedForDelete(null);
      } else {
        toast.error(res.error || "No se pudo eliminar la reserva");
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar / Filtros */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-xl border border-border/60 bg-card/60 backdrop-blur-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filtro de Estado */}
          <div className="w-44">
            <Select
              value={status}
              onValueChange={(val) => {
                setStatus(val as ReservationStatus | "ALL");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs">
                  Todos los estados
                </SelectItem>
                {RESERVATION_STATUSES.map((st) => (
                  <SelectItem key={st} value={st} className="text-xs">
                    {STATUS_LABELS[st]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filtro Rango Desde */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground font-medium">Desde:</span>
            <Input
              type="date"
              className="h-8 text-xs w-36 cursor-pointer bg-background/50 focus:bg-background"
              value={scheduledAtFrom}
              onClick={(e) => (e.target as HTMLInputElement).showPicker?.()}
              onChange={(e) => {
                setScheduledAtFrom(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {/* Filtro Rango Hasta */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground font-medium">Hasta:</span>
            <Input
              type="date"
              className="h-8 text-xs w-36 cursor-pointer bg-background/50 focus:bg-background"
              value={scheduledAtTo}
              onClick={(e) => (e.target as HTMLInputElement).showPicker?.()}
              onChange={(e) => {
                setScheduledAtTo(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {/* Selector de límite por página */}
          <Select
            value={String(limit)}
            onValueChange={(val) => {
              setLimit(Number(val));
              setPage(1);
            }}
          >
            <SelectTrigger className="h-8 text-xs w-28 bg-background/50">
              <SelectValue placeholder="Límite" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5" className="text-xs">
                5 por pág.
              </SelectItem>
              <SelectItem value="10" className="text-xs">
                10 por pág.
              </SelectItem>
              <SelectItem value="20" className="text-xs">
                20 por pág.
              </SelectItem>
              <SelectItem value="50" className="text-xs">
                50 por pág.
              </SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-8 text-xs gap-1 text-muted-foreground hover:text-foreground"
            >
              <FilterX className="h-3.5 w-3.5" />
              Limpiar
            </Button>
          )}
        </div>

        {/* Contador rápido */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium shrink-0 text-right pr-1">
          {isFetching && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
          <span>
            Total: <span className="font-semibold font-mono text-foreground">{total}</span> reservas
          </span>
        </div>
      </div>

      {/* Tabla de Reservas */}
      <div className="rounded-xl border border-border/60 bg-card overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent bg-muted/40 text-xs">
              <TableHead className="font-semibold w-36">Referencia</TableHead>
              <TableHead className="font-semibold">Servicio</TableHead>
              <TableHead className="font-semibold">Cliente</TableHead>
              <TableHead className="font-semibold">Fecha Programada</TableHead>
              <TableHead className="font-semibold">Estado</TableHead>
              <TableHead className="font-semibold text-right">Tarifa</TableHead>
              <TableHead className="w-14 text-center">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reservations.length === 0 ? (
              <TableEmptyState
                colSpan={7}
                title={
                  hasActiveFilters ? "Sin reservas encontradas" : "No hay reservas registradas"
                }
                description={
                  hasActiveFilters
                    ? "Ninguna reserva coincide con los filtros aplicados."
                    : "Aún no se ha registrado ninguna reserva en el sistema."
                }
                createHref={hasActiveFilters ? undefined : "/reservas/nueva"}
                createLabel="Nueva Reserva"
                onReset={hasActiveFilters ? handleResetFilters : undefined}
                icon={CalendarCheck2}
              />
            ) : (
              reservations.map((reservation) => {
                const dateObj = new Date(reservation.scheduledAt);
                // Usamos date-fns (determinista) en vez de toLocale* para evitar hydration mismatch
                // entre Node.js (SSR) y V8 del browser con el locale es-PY.
                const formattedDate = format(dateObj, "d MMM yyyy", { locale: es });
                const formattedTime = format(dateObj, "HH:mm");

                const isPriceOverridden = reservation.effectivePrice !== reservation.basePrice;

                return (
                  <TableRow
                    key={reservation.id}
                    className="text-xs hover:bg-muted/30 transition-colors group cursor-pointer"
                    onClick={() => router.push(`/reservas/${reservation.id}`)}
                  >
                    {/* Referencia */}
                    <TableCell className="font-mono font-medium text-foreground py-3">
                      <Link
                        href={`/reservas/${reservation.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:underline text-primary"
                      >
                        RES-{reservation.publicRef.substring(0, 8).toUpperCase()}
                      </Link>
                    </TableCell>

                    {/* Servicio */}
                    <TableCell className="py-3">
                      <div className="font-medium text-foreground">
                        {reservation.service?.name || "Servicio"}
                      </div>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3" />
                        <span>{reservation.service?.durationMinutes || 60} min</span>
                      </div>
                    </TableCell>

                    {/* Cliente & Establecimiento */}
                    <TableCell className="py-3">
                      <div className="font-medium text-foreground truncate max-w-56">
                        {reservation.client?.businessName || "Cliente"}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono truncate max-w-56">
                        {reservation.establishment?.name
                          ? `${reservation.establishment.name} • RUC: ${reservation.client?.ruc}`
                          : `RUC: ${reservation.client?.ruc}`}
                      </div>
                    </TableCell>

                    {/* Fecha y Hora */}
                    <TableCell className="py-3">
                      <div className="font-medium text-foreground">{formattedDate}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">
                        {formattedTime} hs
                      </div>
                    </TableCell>

                    {/* Estado */}
                    <TableCell className="py-3">
                      <ReservationStatusBadge status={reservation.status} />
                    </TableCell>

                    {/* Precio */}
                    <TableCell className="py-3 text-right">
                      <div className="font-semibold font-mono text-foreground">
                        {formatCurrency(reservation.effectivePrice, reservation.currency)}
                      </div>
                      {isPriceOverridden && (
                        <div className="text-[10px] text-muted-foreground line-through font-mono">
                          {formatCurrency(reservation.basePrice, reservation.currency)}
                        </div>
                      )}
                    </TableCell>

                    {/* Acciones */}
                    <TableCell className="py-3 text-center" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          >
                            <MoreHorizontal className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="text-xs w-48">
                          <DropdownMenuItem
                            onClick={() => router.push(`/reservas/${reservation.id}`)}
                            className="gap-2"
                          >
                            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                            Ver Detalle
                          </DropdownMenuItem>

                          {!["COMPLETED", "CANCELLED"].includes(reservation.status) && (
                            <DropdownMenuItem
                              onSelect={(e) => {
                                e.preventDefault();
                                setSelectedForAssign(reservation);
                                setAssignDialogOpen(true);
                              }}
                              className="gap-2"
                            >
                              <UserPlus className="h-3.5 w-3.5 text-primary" />
                              Asignar Personal
                            </DropdownMenuItem>
                          )}

                          {reservation.status === "DRAFT" && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onSelect={(e) => {
                                  e.preventDefault();
                                  setSelectedForDelete(reservation);
                                  setDeleteDialogOpen(true);
                                }}
                                className="gap-2 text-destructive focus:text-destructive"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Eliminar Borrador
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación */}
      <TablePagination
        page={page}
        total={total}
        limit={limit}
        onPageChange={setPage}
        entityName="reservas"
      />

      {/* Modal Asignar Staff */}
      <AssignStaffDialog
        open={assignDialogOpen}
        onOpenChange={(open) => {
          setAssignDialogOpen(open);
          if (!open) {
            setTimeout(() => {
              setSelectedForAssign(null);
            }, 300);
          }
        }}
        reservationId={selectedForAssign?.id ?? ""}
        serviceId={selectedForAssign?.service?.id}
        scheduledAt={selectedForAssign?.scheduledAt}
        scheduledEndAt={selectedForAssign?.scheduledEndAt}
        currentAssignments={selectedForAssign?.staffAssignments}
      />

      {/* Modal Eliminar Borrador */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent
          className="sm:max-w-md"
          onCloseAutoFocus={() => {
            document.body.style.pointerEvents = "";
          }}
        >
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold">Eliminar Reserva</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  ¿Estás seguro de que deseas eliminar la reserva borrador{" "}
                  <span className="font-mono font-medium text-foreground">
                    {selectedForDelete?.publicRef}
                  </span>
                  ?
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              Eliminar Definitivamente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
