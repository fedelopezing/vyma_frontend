"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import Link from "next/link";
import { Loader2, Save, ArrowLeft, Briefcase, Info } from "lucide-react";
import { z } from "zod";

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

import {
  CreatePositionSchema,
  type CreatePositionFormData,
  type UpdatePositionFormData,
} from "../_types";
import { createPosition } from "../_actions/create-position";
import { updatePosition } from "../_actions/update-position";
import type { Position } from "@/@core";

const FormSchema = CreatePositionSchema.extend({
  isActive: z.boolean().optional(),
});

type FormValues = z.infer<typeof FormSchema>;

interface PositionFormProps {
  initialData?: Partial<Position> | null;
  positionId?: number;
}

export function PositionForm({ initialData, positionId }: PositionFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(positionId);

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      isActive: initialData?.isActive ?? true,
    },
  });

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      try {
        if (isEditing && positionId) {
          const updatePayload: UpdatePositionFormData = {
            name: values.name.trim(),
            description: values.description?.trim() || undefined,
            isActive: values.isActive,
          };
          const result = await updatePosition(positionId, updatePayload);

          if (result.success) {
            toast.success("Cargo actualizado correctamente");
            await queryClient.invalidateQueries({ queryKey: ["positions"] });
            await queryClient.invalidateQueries({ queryKey: ["positions", positionId] });
            router.push("/configuraciones/puestos");
            router.refresh();
          } else {
            if (result.statusCode === 409) {
              toast.error("Ya existe un cargo con este nombre en tu organización.");
            } else {
              toast.error(result.error ?? "Error al actualizar el cargo");
            }
          }
        } else {
          const createPayload: CreatePositionFormData = {
            name: values.name.trim(),
            description: values.description?.trim() || undefined,
          };
          const result = await createPosition(createPayload);

          if (result.success) {
            toast.success("Cargo creado correctamente");
            await queryClient.invalidateQueries({ queryKey: ["positions"] });
            router.push("/configuraciones/puestos");
            router.refresh();
          } else {
            if (result.statusCode === 409) {
              toast.error("Ya existe un cargo con este nombre en tu organización.");
            } else {
              toast.error(result.error ?? "Error al crear el cargo");
            }
          }
        }
      } catch (err) {
        console.error("Error inesperado en PositionForm:", err);
        toast.error("Ocurrió un error inesperado al procesar la solicitud.");
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/configuraciones/puestos">
            <Button variant="ghost" size="sm" type="button" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver a Puestos
            </Button>
          </Link>

          <Button type="submit" disabled={isPending} className="gap-2 font-medium">
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {isEditing ? "Actualizar Cargo" : "Guardar Cargo"}
              </>
            )}
          </Button>
        </div>

        <Card className="shadow-sm border-border/60">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-xl">
                  {isEditing ? "Detalles del Cargo" : "Nuevo Cargo"}
                </CardTitle>
                <CardDescription>
                  Define la denominación y alcance del puesto laboral dentro del catálogo propio de
                  tu empresa.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 pt-2">
            {/* Campo Nombre */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold text-foreground">
                    Nombre del Cargo <span className="text-destructive font-bold">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Personal de Limpieza, Supervisor de Turno, Manicurista..."
                      maxLength={100}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5" />
                    Nombre único visible en la asignación de colaboradores (máximo 100 caracteres).
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Campo Descripción */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-foreground">
                    Descripción / Responsabilidades Principales{" "}
                    <span className="text-xs text-muted-foreground font-normal">(Opcional)</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Detalla brevemente las responsabilidades operativas o requerimientos del puesto..."
                      rows={4}
                      maxLength={255}
                      className="resize-none"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormDescription className="text-xs text-muted-foreground">
                    Máximo 255 caracteres.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Switch de Estado (Solo en Edición) */}
            {isEditing && (
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 bg-muted/20">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base font-semibold text-foreground">
                        Estado del Cargo
                      </FormLabel>
                      <FormDescription className="text-xs text-muted-foreground">
                        Los cargos inactivos no aparecerán en el selector al dar de alta nuevos
                        colaboradores, pero mantendrán el historial de los colaboradores ya
                        asignados.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}
