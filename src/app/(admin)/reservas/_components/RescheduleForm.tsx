"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  CalendarClock,
  ArrowLeft,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Clock,
  RotateCcw,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { RescheduleSchema, type RescheduleFormData } from "../_types";
import { rescheduleReservation } from "../_actions";
import { AvailabilityPicker, type SelectedStaffAssignment } from "./AvailabilityPicker";
import type { Reservation } from "@/@core";

interface RescheduleFormProps {
  reservation: Reservation;
}

export function RescheduleForm({ reservation }: RescheduleFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = React.useTransition();

  const durationMinutes = reservation.service?.durationMinutes || 60;

  const currentLead = React.useMemo(() => {
    return reservation.staffAssignments?.find((a) => a.assignmentRole === "LEAD");
  }, [reservation.staffAssignments]);

  const currentLeadId = currentLead?.staffMemberId;

  // Estado del equipo seleccionado: inicia vacío, AvailabilityPicker pre-seleccionará
  // automáticamente al líder actual en caso de que esté disponible en la fecha/hora seleccionada.
  const [selectedStaff, setSelectedStaff] = React.useState<SelectedStaffAssignment[]>([]);

  // Initial custom end time if reservation had scheduledEndAt
  const initialEndDetails = React.useMemo(() => {
    if (!reservation.scheduledEndAt) return { isCustom: false, time: "" };
    try {
      const start = new Date(reservation.scheduledAt);
      const end = new Date(reservation.scheduledEndAt);
      const diffMin = Math.round((end.getTime() - start.getTime()) / 60000);
      const isCustom = diffMin !== durationMinutes;
      const hh = String(end.getHours()).padStart(2, "0");
      const mm = String(end.getMinutes()).padStart(2, "0");
      return { isCustom, time: `${hh}:${mm}` };
    } catch {
      return { isCustom: false, time: "" };
    }
  }, [reservation.scheduledAt, reservation.scheduledEndAt, durationMinutes]);

  const [isCustomEnd, setIsCustomEnd] = React.useState(initialEndDetails.isCustom);
  const [customEndTime, setCustomEndTime] = React.useState(initialEndDetails.time);

  // Parse existing date to valid ISO string for DateTimePicker
  const initialIso = React.useMemo(() => {
    if (!reservation.scheduledAt) return "";
    try {
      const d = new Date(reservation.scheduledAt);
      return isNaN(d.getTime()) ? "" : d.toISOString();
    } catch {
      return "";
    }
  }, [reservation.scheduledAt]);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RescheduleFormData>({
    resolver: zodResolver(RescheduleSchema),
    defaultValues: {
      scheduledAt: initialIso,
    },
  });

  const watchedScheduledAt = watch("scheduledAt");

  const calculatedStartIso = React.useMemo(() => {
    if (!watchedScheduledAt) return undefined;
    try {
      const start = new Date(watchedScheduledAt);
      return isNaN(start.getTime()) ? undefined : start.toISOString();
    } catch {
      return undefined;
    }
  }, [watchedScheduledAt]);

  // Compute base scheduledEndAt ISO
  const calculatedEndIso = React.useMemo(() => {
    if (!watchedScheduledAt) return undefined;
    try {
      const start = new Date(watchedScheduledAt);
      if (isNaN(start.getTime())) return undefined;
      const end = new Date(start.getTime() + durationMinutes * 60000);
      return end.toISOString();
    } catch {
      return undefined;
    }
  }, [watchedScheduledAt, durationMinutes]);

  // Actual effective end ISO (calculated by default, or customized by user)
  const actualEndIso = React.useMemo(() => {
    if (!calculatedStartIso) return undefined;
    if (isCustomEnd && customEndTime) {
      try {
        const [h, m] = customEndTime.split(":").map(Number);
        const d = new Date(calculatedStartIso);
        d.setHours(h, m, 0, 0);
        return !isNaN(d.getTime()) ? d.toISOString() : calculatedEndIso;
      } catch {
        return calculatedEndIso;
      }
    }
    return calculatedEndIso;
  }, [calculatedStartIso, isCustomEnd, customEndTime, calculatedEndIso]);

  // Sincronizar campo customEndTime al cambiar el horario de inicio si no es custom
  React.useEffect(() => {
    if (calculatedEndIso && !isCustomEnd) {
      const d = new Date(calculatedEndIso);
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      setCustomEndTime(`${hh}:${mm}`);
    }
  }, [calculatedEndIso, isCustomEnd]);

  // Duración efectiva en minutos
  const effectiveDurationMinutes = React.useMemo(() => {
    if (!calculatedStartIso || !actualEndIso) return durationMinutes;
    const diff = Math.round(
      (new Date(actualEndIso).getTime() - new Date(calculatedStartIso).getTime()) / 60000,
    );
    return diff > 0 ? diff : durationMinutes;
  }, [calculatedStartIso, actualEndIso, durationMinutes]);

  const isEndAfterStart = React.useMemo(() => {
    if (!calculatedStartIso || !actualEndIso) return true;
    return new Date(actualEndIso).getTime() > new Date(calculatedStartIso).getTime();
  }, [calculatedStartIso, actualEndIso]);

  const addMinutesToEnd = (extraMinutes: number) => {
    if (!calculatedStartIso) return;
    const baseDate = new Date(calculatedStartIso);
    const newEnd = new Date(baseDate.getTime() + (durationMinutes + extraMinutes) * 60000);
    const hh = String(newEnd.getHours()).padStart(2, "0");
    const mm = String(newEnd.getMinutes()).padStart(2, "0");
    setIsCustomEnd(true);
    setCustomEndTime(`${hh}:${mm}`);
  };

  const resetToEndDuration = () => {
    setIsCustomEnd(false);
    if (calculatedEndIso) {
      const d = new Date(calculatedEndIso);
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      setCustomEndTime(`${hh}:${mm}`);
    }
  };

  const onSubmit = (data: RescheduleFormData) => {
    if (!isEndAfterStart) {
      toast.error("El horario final de la ventana debe ser posterior al de inicio");
      return;
    }

    if (selectedStaff.length === 0) {
      toast.error("Debes seleccionar al menos un colaborador disponible para la reserva");
      return;
    }

    startTransition(async () => {
      try {
        const startIso = new Date(data.scheduledAt).toISOString();
        const endIso = actualEndIso;

        const res = await rescheduleReservation(reservation.id, {
          scheduledAt: startIso,
          scheduledEndAt: endIso,
          staffAssignments: selectedStaff,
        });

        if (res.success) {
          toast.success("Reserva reprogramada exitosamente");
          queryClient.invalidateQueries({ queryKey: ["reservation", reservation.id] });
          queryClient.invalidateQueries({ queryKey: ["reservations"] });
          router.push(`/reservas/${reservation.id}`);
        } else {
          toast.error(res.error || "No se pudo reprogramar la reserva");
        }
      } catch {
        toast.error("Fecha y hora inválidas");
      }
    });
  };

  const formattedCurrentDate = React.useMemo(() => {
    if (!reservation.scheduledAt) return "";
    try {
      const d = new Date(reservation.scheduledAt);
      if (isNaN(d.getTime())) return "";
      return format(d, "EEEE, d 'de' MMMM 'de' yyyy, HH:mm 'hs'", { locale: es });
    } catch {
      return "";
    }
  }, [reservation.scheduledAt]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      {/* Header Info */}
      <div className="rounded-xl border border-border/60 bg-card p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <span>Ref: {reservation.publicRef}</span>
          <span>•</span>
          <span>{reservation.service?.name}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-start gap-3 p-3 rounded-lg border border-border/50 bg-muted/20">
            <CalendarClock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <span className="font-medium text-foreground">Horario Actual Programado:</span>
              <p className="text-muted-foreground capitalize" suppressHydrationWarning>
                {formattedCurrentDate}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-lg border border-border/50 bg-muted/20">
            <Users className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <span className="font-medium text-foreground">Equipo Actual:</span>
              {currentLead ? (
                <p className="text-muted-foreground">
                  Líder:{" "}
                  <span className="font-semibold text-foreground">
                    {currentLead.firstName} {currentLead.lastName}
                  </span>
                  {reservation.staffAssignments && reservation.staffAssignments.length > 1 && (
                    <span className="text-[11px] block text-muted-foreground">
                      (+{reservation.staffAssignments.length - 1} colaborador(es) más)
                    </span>
                  )}
                </p>
              ) : (
                <p className="text-muted-foreground italic">Sin equipo asignado</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Selector de Nueva Fecha y Hora */}
      <div className="rounded-xl border border-border/60 bg-card p-5 shadow-xs space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-foreground">Seleccionar Nuevo Horario</h3>
          <p className="text-xs text-muted-foreground">
            Duración estimada del servicio: {durationMinutes} minutos.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="scheduledAt" className="text-xs font-medium">
            Nueva Fecha y Hora de Inicio <span className="text-destructive">*</span>
          </Label>
          <Controller
            control={control}
            name="scheduledAt"
            render={({ field }) => (
              <DateTimePicker
                id="scheduledAt"
                value={field.value}
                onChange={field.onChange}
                disabled={isPending}
                placeholder="Selecciona fecha y hora de atención..."
              />
            )}
          />
          {errors.scheduledAt && (
            <p className="text-xs text-destructive flex items-center gap-1 mt-1">
              <AlertCircle className="h-3.5 w-3.5" />
              {errors.scheduledAt.message}
            </p>
          )}
        </div>

        {/* Panel de Horario de Fin y Ajustes */}
        {calculatedStartIso && actualEndIso && (
          <div className="rounded-xl border border-border/70 bg-card p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-border/40">
              <div>
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                  Ventana de Ejecución:
                </span>
                <p className="text-xs text-muted-foreground mt-0.5" suppressHydrationWarning>
                  De{" "}
                  <span
                    className="font-mono font-semibold text-foreground"
                    suppressHydrationWarning
                  >
                    {format(new Date(calculatedStartIso), "HH:mm")} hs
                  </span>{" "}
                  a{" "}
                  <span
                    className="font-mono font-semibold text-foreground"
                    suppressHydrationWarning
                  >
                    {format(new Date(actualEndIso), "HH:mm")} hs
                  </span>{" "}
                  ({effectiveDurationMinutes} minutos totales)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="border-primary/30 text-primary font-mono text-xs"
                >
                  {effectiveDurationMinutes} MIN
                </Badge>
                {isCustomEnd && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={resetToEndDuration}
                    className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                    title="Restablecer a la duración base del servicio"
                  >
                    <RotateCcw className="h-3 w-3 mr-1" />
                    Restablecer ({durationMinutes}m)
                  </Button>
                )}
              </div>
            </div>

            {/* Controles de modificación de fin */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-muted-foreground">Ajustar fin:</span>
              <Input
                type="time"
                value={customEndTime}
                onChange={(e) => {
                  setIsCustomEnd(true);
                  setCustomEndTime(e.target.value);
                }}
                className="w-28 text-xs h-7 font-mono bg-background"
              />

              {/* Botones de ajuste rápido */}
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addMinutesToEnd(30)}
                  className="h-7 text-[10.5px] px-2"
                >
                  +30m
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addMinutesToEnd(60)}
                  className="h-7 text-[10.5px] px-2"
                >
                  +1h
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addMinutesToEnd(120)}
                  className="h-7 text-[10.5px] px-2"
                >
                  +2h
                </Button>
              </div>

              {!isEndAfterStart && (
                <p className="text-[11px] text-destructive font-medium flex items-center gap-1 w-full mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  El horario final debe ser posterior al de inicio.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Panel de disponibilidad y selección de equipo */}
        <AvailabilityPicker
          serviceId={reservation.service?.id}
          startAt={calculatedStartIso}
          endAt={actualEndIso}
          excludeReservationId={reservation.id}
          initialLeadId={currentLeadId}
          selectedStaff={selectedStaff}
          onStaffChange={setSelectedStaff}
        />
      </div>

      {/* Botones de acción */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => router.push(`/reservas/${reservation.id}`)}
          disabled={isPending}
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
          Volver al Detalle
        </Button>

        <Button type="submit" size="sm" disabled={isPending || !isEndAfterStart}>
          {isPending ? (
            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
          )}
          Confirmar Reprogramación
        </Button>
      </div>
    </form>
  );
}
