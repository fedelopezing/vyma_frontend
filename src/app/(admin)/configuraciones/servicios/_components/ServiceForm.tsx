"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import Link from "next/link";
import { Loader2, Save, ArrowLeft, Clock, Banknote, Sparkles } from "lucide-react";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib";

import {
  CreateServiceSchema,
  type CreateServiceFormData,
  type UpdateServiceFormData,
} from "../_types";
import { createService } from "../_actions/create-service";
import { updateService } from "../_actions/update-service";
import { z } from "zod";

const FormSchema = CreateServiceSchema.extend({
  isActive: z.boolean().optional(),
});

type FormValues = z.infer<typeof FormSchema>;

interface ServiceFormProps {
  initialData?: Partial<FormValues>;
  serviceId?: string;
}

export function ServiceForm({ initialData, serviceId }: ServiceFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(serviceId);

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      durationMinutes: initialData?.durationMinutes ?? 60,
      price: initialData?.price ?? 0,
      isActive: initialData?.isActive ?? true,
    },
  });

  const watchedPrice = useWatch({ control: form.control, name: "price" });
  const watchedDuration = useWatch({ control: form.control, name: "durationMinutes" });

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      try {
        if (isEditing && serviceId) {
          const updatePayload: UpdateServiceFormData = {
            name: values.name,
            description: values.description,
            durationMinutes: values.durationMinutes,
            price: values.price,
            isActive: values.isActive,
          };
          const result = await updateService(serviceId, updatePayload);

          if (result.success) {
            toast.success("Servicio actualizado correctamente");
            await queryClient.invalidateQueries({ queryKey: ["services"] });
            await queryClient.invalidateQueries({ queryKey: ["service", serviceId] });
            router.push("/configuraciones/servicios");
            router.refresh();
          } else {
            if (result.statusCode === 409) {
              toast.error("Ya existe un servicio con este nombre en la empresa.");
            } else {
              toast.error(result.error ?? "Error al actualizar el servicio");
            }
          }
        } else {
          const createPayload: CreateServiceFormData = {
            name: values.name,
            description: values.description,
            durationMinutes: values.durationMinutes,
            price: values.price,
          };
          const result = await createService(createPayload);

          if (result.success) {
            toast.success("Servicio creado exitosamente");
            await queryClient.invalidateQueries({ queryKey: ["services"] });
            router.push("/configuraciones/servicios");
            router.refresh();
          } else {
            if (result.statusCode === 409) {
              toast.error("Ya existe un servicio con este nombre en la empresa.");
            } else {
              toast.error(result.error ?? "Error al crear el servicio");
            }
          }
        }
      } catch (error) {
        console.error("Error al guardar el servicio:", error);
        toast.error("Ocurrió un error inesperado al guardar el servicio");
      }
    });
  };

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="space-y-1">
        <div className="flex items-center gap-2 text-primary text-sm font-medium">
          <Sparkles className="h-4 w-4" />
          <span>{isEditing ? "Edición de Catálogo" : "Nuevo Registro"}</span>
        </div>
        <CardTitle className="text-xl">
          {isEditing ? "Modificar Servicio" : "Información del Servicio"}
        </CardTitle>
        <CardDescription>
          {isEditing
            ? "Actualiza los parámetros, tarifas y disponibilidad de este servicio."
            : "Define los datos principales del servicio para que esté disponible en contratos y agendamientos."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Nombre del Servicio */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Nombre del Servicio *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ej. Limpieza Profunda de Oficinas"
                        {...field}
                        disabled={isPending}
                        className="bg-background/50 focus:bg-background"
                      />
                    </FormControl>
                    <FormDescription>
                      Nombre descriptivo único dentro de tu organización.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Descripción */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Descripción Detallada *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe el alcance, procedimientos y equipos incluidos..."
                        rows={3}
                        {...field}
                        disabled={isPending}
                        className="bg-background/50 focus:bg-background resize-none"
                      />
                    </FormControl>
                    <FormDescription>
                      Información técnica o de referencia para el personal y el cliente.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Duración en minutos */}
              <FormField
                control={form.control}
                name="durationMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      Duración Estimada (minutos) *
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        step={1}
                        placeholder="60"
                        {...field}
                        disabled={isPending}
                        className="bg-background/50 focus:bg-background"
                      />
                    </FormControl>
                    <FormDescription>
                      {watchedDuration && Number(watchedDuration) > 0
                        ? `Aproximadamente ${Math.floor(Number(watchedDuration) / 60)}h ${Number(watchedDuration) % 60}m`
                        : "Tiempo estándar de ejecución."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Precio Base */}
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <Banknote className="h-4 w-4 text-muted-foreground" />
                      Precio Base Sugerido (PYG) *
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step={1000}
                        placeholder="150000"
                        {...field}
                        disabled={isPending}
                        className="bg-background/50 focus:bg-background"
                      />
                    </FormControl>
                    <FormDescription>
                      {watchedPrice !== undefined && !isNaN(Number(watchedPrice))
                        ? `Equivale a: ${formatCurrency(Number(watchedPrice), "PYG")}`
                        : "Precio de referencia para contratos y reservas."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Estado Activo / Inactivo (solo en modo edición o creación) */}
              {isEditing && (
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2 flex flex-row items-center justify-between rounded-lg border p-4 bg-muted/20">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base font-semibold">
                          Estado del Servicio
                        </FormLabel>
                        <FormDescription>
                          Los servicios inactivos no pueden seleccionarse para nuevos contratos ni
                          agendamientos.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isPending}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}
            </div>

            {/* Acciones */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/50">
              <Link href="/configuraciones/servicios">
                <Button type="button" variant="outline" disabled={isPending} className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Cancelar
                </Button>
              </Link>
              <Button type="submit" disabled={isPending} className="gap-2 min-w-[140px]">
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {isEditing ? "Guardar Cambios" : "Crear Servicio"}
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
