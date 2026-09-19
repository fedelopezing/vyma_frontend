"use client";

import * as React from "react";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Navigation,
  Play,
  CalendarX2,
  DollarSign,
  AlertTriangle,
  AlertCircle,
  Loader2,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ReservationStatusBadge } from "./ReservationStatusBadge";
import { PriceOverrideDialog } from "./PriceOverrideDialog";
import { transitionReservationStatus } from "../_actions";
import { VALID_FSM_TRANSITIONS, STATUS_LABELS } from "../_types";
import type { Reservation, ReservationStatus } from "@/@core";

interface StatusTransitionPanelProps {
  reservation: Reservation;
  onUpdated?: () => void;
}

export function StatusTransitionPanel({ reservation, onUpdated }: StatusTransitionPanelProps) {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = React.useTransition();

  // Modals state
  const [cancelModalOpen, setCancelModalOpen] = React.useState(false);
  const [cancellationReason, setCancellationReason] = React.useState("");
  const [cancelError, setCancelError] = React.useState<string | null>(null);

  const [priceOverrideOpen, setPriceOverrideOpen] = React.useState(false);

  const validNextStates = VALID_FSM_TRANSITIONS[reservation.status] || [];
  const isTerminal = ["COMPLETED", "RESCHEDULED", "CANCELLED"].includes(reservation.status);

  const handleTransition = (newStatus: ReservationStatus) => {
    if (newStatus === "CANCELLED") {
      setCancellationReason("");
      setCancelError(null);
      setCancelModalOpen(true);
      return;
    }

    startTransition(async () => {
      const res = await transitionReservationStatus(reservation.id, {
        newStatus,
      });

      if (res.success) {
        toast.success(`Estado actualizado a ${STATUS_LABELS[newStatus]}`);
        queryClient.invalidateQueries({ queryKey: ["reservation", reservation.id] });
        queryClient.invalidateQueries({ queryKey: ["reservations"] });
        onUpdated?.();
      } else {
        toast.error(res.error || "No se pudo cambiar el estado de la reserva");
      }
    });
  };

  const handleConfirmCancel = () => {
    if (!cancellationReason || cancellationReason.trim().length < 5) {
      setCancelError("Debes especificar un motivo justificado (mínimo 5 caracteres)");
      return;
    }

    startTransition(async () => {
      const res = await transitionReservationStatus(reservation.id, {
        newStatus: "CANCELLED",
        cancellationReason: cancellationReason.trim(),
      });

      if (res.success) {
        toast.success("Reserva cancelada correctamente");
        queryClient.invalidateQueries({ queryKey: ["reservation", reservation.id] });
        queryClient.invalidateQueries({ queryKey: ["reservations"] });
        setCancelModalOpen(false);
        onUpdated?.();
      } else {
        toast.error(res.error || "No se pudo cancelar la reserva");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Panel Unificado de Operaciones */}
      <div className="rounded-xl border border-border/60 bg-card p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Estado Operativo
          </span>
          <ReservationStatusBadge status={reservation.status} />
        </div>

        {reservation.cancellationReason && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-600 dark:text-red-400 space-y-1">
            <div className="flex items-center gap-1.5 font-medium">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>Motivo de Cancelación:</span>
            </div>
            <p className="italic pl-5">&ldquo;{reservation.cancellationReason}&rdquo;</p>
          </div>
        )}

        {/* Acciones Disponibles */}
        <div className="space-y-2 pt-2 border-t border-border/40">
          <span className="text-[11px] font-semibold text-muted-foreground block">
            {isTerminal ? "Flujo Finalizado" : "Próximas Acciones Disponibles"}
          </span>

          {isTerminal ? (
            <p className="text-xs text-muted-foreground italic py-1">
              Esta reserva se encuentra en estado terminal. No admite transiciones adicionales de
              estado.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {validNextStates.map((targetStatus) => {
                let buttonVariant: "default" | "outline" | "destructive" | "secondary" = "outline";
                let Icon = ChevronRight;

                if (targetStatus === "CONFIRMED") {
                  buttonVariant = "default";
                  Icon = CheckCircle2;
                } else if (targetStatus === "EN_ROUTE") {
                  buttonVariant = "default";
                  Icon = Navigation;
                } else if (targetStatus === "IN_PROGRESS") {
                  buttonVariant = "default";
                  Icon = Play;
                } else if (targetStatus === "COMPLETED") {
                  buttonVariant = "default";
                  Icon = CheckCircle2;
                } else if (targetStatus === "CANCELLED") {
                  buttonVariant = "outline";
                  Icon = CalendarX2;
                }

                const isCancelBtn = targetStatus === "CANCELLED";

                return (
                  <Button
                    key={targetStatus}
                    variant={buttonVariant}
                    size="sm"
                    className={`w-full justify-between text-xs font-medium transition-all duration-200 ${
                      isCancelBtn
                        ? "text-red-500 hover:text-red-600 hover:bg-red-500/10 border-red-500/30"
                        : ""
                    }`}
                    onClick={() => handleTransition(targetStatus)}
                    disabled={isPending}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5" />
                      <span>
                        {targetStatus === "CONFIRMED" && "Confirmar Reserva"}
                        {targetStatus === "EN_ROUTE" && "Marcar En Camino"}
                        {targetStatus === "IN_PROGRESS" && "Iniciar Ejecución"}
                        {targetStatus === "COMPLETED" && "Finalizar Reserva"}
                        {targetStatus === "CANCELLED" && "Cancelar Reserva"}
                      </span>
                    </div>
                    {isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ChevronRight className="h-3 w-3 opacity-60" />
                    )}
                  </Button>
                );
              })}

              {/* Ajustar Tarifa Manualmente */}
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-between text-xs font-medium transition-all duration-200 hover:bg-emerald-500/10 hover:text-emerald-500 hover:border-emerald-500/30"
                onClick={() => setPriceOverrideOpen(true)}
                disabled={isPending}
              >
                <div className="flex items-center gap-2">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Ajustar Tarifa Manualmente</span>
                </div>
                <ChevronRight className="h-3 w-3 opacity-60" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <PriceOverrideDialog
        open={priceOverrideOpen}
        onOpenChange={setPriceOverrideOpen}
        reservationId={reservation.id}
        currentPrice={reservation.effectivePrice}
        currency={reservation.currency}
        onSuccess={onUpdated}
      />

      {/* Modal Confirmar Cancelación */}
      <Dialog open={cancelModalOpen} onOpenChange={setCancelModalOpen}>
        <DialogContent
          className="sm:max-w-md"
          onCloseAutoFocus={() => {
            document.body.style.pointerEvents = "";
          }}
        >
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
                <CalendarX2 className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold">Cancelar Reserva</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Esta acción es irreversible y liberará los recursos asignados.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-3 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="reason" className="text-xs font-medium">
                Motivo de Cancelación <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="reason"
                placeholder="Indica la razón justificada (mínimo 5 caracteres)..."
                rows={3}
                className="text-xs resize-none"
                value={cancellationReason}
                onChange={(e) => {
                  setCancellationReason(e.target.value);
                  if (cancelError) setCancelError(null);
                }}
              />
              {cancelError && (
                <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {cancelError}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCancelModalOpen(false)}
              disabled={isPending}
            >
              Volver
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleConfirmCancel}
              disabled={isPending}
            >
              {isPending && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              Confirmar Cancelación
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
