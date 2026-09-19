"use client";

import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { DollarSign, AlertCircle, Loader2 } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from "@/lib";
import {
  PriceOverrideSchema,
  type PriceOverrideFormData,
  PRICE_OVERRIDE_MOTIVES,
  PRICE_OVERRIDE_MOTIVE_LABELS,
} from "../_types";
import { priceOverride } from "../_actions";

interface PriceOverrideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reservationId: string;
  currentPrice: number;
  currency?: string;
  onSuccess?: () => void;
}

export function PriceOverrideDialog({
  open,
  onOpenChange,
  reservationId,
  currentPrice,
  currency = "PYG",
  onSuccess,
}: PriceOverrideDialogProps) {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = React.useTransition();

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PriceOverrideFormData>({
    resolver: zodResolver(PriceOverrideSchema),
    defaultValues: {
      newPrice: currentPrice,
      motive: "COMMERCIAL",
      notes: "",
    },
  });

  React.useEffect(() => {
    if (open) {
      reset({
        newPrice: currentPrice,
        motive: "COMMERCIAL",
        notes: "",
      });
    }
  }, [open, currentPrice, reset]);

  const selectedMotive = useWatch({ control, name: "motive" });

  const onSubmit = (data: PriceOverrideFormData) => {
    startTransition(async () => {
      const res = await priceOverride(reservationId, data);
      if (res.success) {
        toast.success("Tarifa ajustada exitosamente");
        queryClient.invalidateQueries({ queryKey: ["reservation", reservationId] });
        queryClient.invalidateQueries({ queryKey: ["reservation-audit", reservationId] });
        queryClient.invalidateQueries({ queryKey: ["reservations"] });
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(res.error || "No se pudo actualizar la tarifa");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold">Ajuste Manual de Tarifa</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Registra un cambio de precio auditado con justificación obligatoria.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {/* Tarifa actual */}
          <div className="rounded-lg border border-border/50 bg-muted/30 p-3 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Tarifa efectiva actual:</span>
            <span className="font-semibold font-mono text-foreground">
              {formatCurrency(currentPrice, currency)}
            </span>
          </div>

          {/* Nuevo Precio */}
          <div className="space-y-1.5">
            <Label htmlFor="newPrice" className="text-xs font-medium">
              Nueva Tarifa ({currency}) <span className="text-destructive">*</span>
            </Label>
            <Controller
              control={control}
              name="newPrice"
              render={({ field }) => (
                <Input
                  id="newPrice"
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  className="font-mono text-sm"
                  value={
                    field.value !== undefined && field.value !== null
                      ? formatNumberWithDots(field.value)
                      : ""
                  }
                  onChange={(e) => {
                    const parsed = parseFormattedNumber(e.target.value);
                    field.onChange(parsed);
                  }}
                />
              )}
            />
            {errors.newPrice && (
              <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.newPrice.message}
              </p>
            )}
          </div>

          {/* Motivo */}
          <div className="space-y-1.5">
            <Label htmlFor="motive" className="text-xs font-medium">
              Motivo del Ajuste <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedMotive}
              onValueChange={(val) => setValue("motive", val as PriceOverrideFormData["motive"])}
            >
              <SelectTrigger id="motive" className="text-xs">
                <SelectValue placeholder="Selecciona un motivo" />
              </SelectTrigger>
              <SelectContent>
                {PRICE_OVERRIDE_MOTIVES.map((motive) => (
                  <SelectItem key={motive} value={motive} className="text-xs">
                    {PRICE_OVERRIDE_MOTIVE_LABELS[motive]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.motive && (
              <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.motive.message}
              </p>
            )}
          </div>

          {/* Notas / Observaciones */}
          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-xs font-medium">
              Observaciones adicionales (Opcional)
            </Label>
            <Textarea
              id="notes"
              placeholder="Ej: Descuento acordado por paquete de 5 sesiones..."
              rows={3}
              maxLength={500}
              className="text-xs resize-none"
              {...register("notes")}
            />
            {errors.notes && (
              <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.notes.message}
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              Guardar Ajuste
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
