"use client";

import React, { useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CreateEmployerRegistrationSchema,
  type CreateEmployerRegistrationFormData,
  type EmployerRegistration,
} from "../_types";
import { saveEmployerRegistration } from "../_actions";
import { Loader2, Save, ShieldCheck } from "lucide-react";

interface EmployerRegistrationFormProps {
  initialRegistration: EmployerRegistration | null;
}

export const EmployerRegistrationForm: React.FC<EmployerRegistrationFormProps> = ({
  initialRegistration,
}) => {
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(initialRegistration);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateEmployerRegistrationFormData>({
    resolver: zodResolver(CreateEmployerRegistrationSchema),
    defaultValues: {
      ipsEmployerNumber: initialRegistration?.ipsEmployerNumber || "",
      mtessReopNumber: initialRegistration?.mtessReopNumber || "",
      riskCategory: initialRegistration?.riskCategory || undefined,
    },
  });

  const onSubmit = (data: CreateEmployerRegistrationFormData) => {
    startTransition(async () => {
      const result = await saveEmployerRegistration(data, isEditing);
      if (result.success) {
        toast.success(
          isEditing
            ? "Registro patronal actualizado correctamente"
            : "Registro patronal guardado correctamente",
        );
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <Card className="border border-border/80 shadow-xs">
      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-md bg-primary/10 text-primary">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold">
              Registro Patronal (IPS y MTESS)
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              Configura los identificadores ante el Instituto de Previsión Social y el Ministerio de Trabajo.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Nro Patronal IPS */}
            <div className="space-y-1.5">
              <Label htmlFor="ipsEmployerNumber" className="text-sm font-medium">
                N° Patronal IPS
              </Label>
              <Input
                id="ipsEmployerNumber"
                {...register("ipsEmployerNumber")}
                disabled={isPending}
                placeholder="Ej: 001-0520-2024"
              />
              {errors.ipsEmployerNumber && (
                <p className="text-xs text-destructive">{errors.ipsEmployerNumber.message}</p>
              )}
            </div>

            {/* Nro REOP MTESS */}
            <div className="space-y-1.5">
              <Label htmlFor="mtessReopNumber" className="text-sm font-medium">
                N° REOP (MTESS)
              </Label>
              <Input
                id="mtessReopNumber"
                {...register("mtessReopNumber")}
                disabled={isPending}
                placeholder="Ej: REOP-98421"
              />
              {errors.mtessReopNumber && (
                <p className="text-xs text-destructive">{errors.mtessReopNumber.message}</p>
              )}
            </div>

            {/* Categoría de Riesgo IPS */}
            <div className="space-y-1.5">
              <Label htmlFor="riskCategory" className="text-sm font-medium">
                Categoría de Riesgo IPS
              </Label>
              <Controller
                name="riskCategory"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || ""}
                    disabled={isPending}
                  >
                    <SelectTrigger id="riskCategory" className="w-full">
                      <SelectValue placeholder="Seleccione categoría de riesgo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MINIMO">Mínimo (Oficina / Servicios administrativos)</SelectItem>
                      <SelectItem value="BAJO">Bajo</SelectItem>
                      <SelectItem value="MEDIO">Medio (Comercio / Logística liviana)</SelectItem>
                      <SelectItem value="ALTO">Alto</SelectItem>
                      <SelectItem value="MUY_ALTO">Muy Alto (Construcción / Industria pesada)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.riskCategory && (
                <p className="text-xs text-destructive">{errors.riskCategory.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-border/40">
            <Button type="submit" disabled={isPending} className="gap-2 min-w-36">
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isEditing ? "Actualizar Registro" : "Guardar Registro"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
