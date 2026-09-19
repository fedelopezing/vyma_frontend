"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import Link from "next/link";
import {
  Loader2,
  Save,
  ArrowLeft,
  Clock,
  Banknote,
  Sparkles,
  Users,
  X,
  Info,
  ChevronDown,
  Check,
  Search,
} from "lucide-react";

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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatNumberWithDots } from "@/lib";
import { cn } from "@/lib/utils";
import { useActivePositions } from "@/app/(admin)/personal/_hooks/use-active-positions";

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
  initialData?: Partial<FormValues> & { requiredPositionIds?: number[] | null };
  serviceId?: string;
}

export function ServiceForm({ initialData, serviceId }: ServiceFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(serviceId);

  const [selectedPositionIds, setSelectedPositionIds] = useState<number[]>(
    () => initialData?.requiredPositionIds ?? [],
  );
  const [positionSearchQuery, setPositionSearchQuery] = useState("");
  const [positionPickerOpen, setPositionPickerOpen] = useState(false);
  const [priceInput, setPriceInput] = useState<string>(() =>
    initialData?.price !== undefined && initialData?.price !== null
      ? formatNumberWithDots(initialData.price)
      : "",
  );

  const { data: allPositions = [], isLoading: loadingPositions } = useActivePositions();

  const filteredPositions = allPositions.filter((p) =>
    p.name.toLowerCase().includes(positionSearchQuery.toLowerCase()),
  );

  const selectedPositions = allPositions.filter((p) => selectedPositionIds.includes(Number(p.id)));

  const togglePosition = (id: number) => {
    setSelectedPositionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const removePosition = (id: number) => {
    setSelectedPositionIds((prev) => prev.filter((x) => x !== id));
  };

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

  const watchedDuration = useWatch({ control: form.control, name: "durationMinutes" });

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      try {
        const positionsPayload = selectedPositionIds.length > 0 ? selectedPositionIds : undefined;

        if (isEditing && serviceId) {
          const updatePayload: UpdateServiceFormData = {
            name: values.name,
            description: values.description,
            durationMinutes: values.durationMinutes,
            price: values.price,
            isActive: values.isActive,
            requiredPositionIds: positionsPayload,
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
            requiredPositionIds: positionsPayload,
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
          <span>{isEditing ? "Edicion de Catalogo" : "Nuevo Registro"}</span>
        </div>
        <CardTitle className="text-xl">
          {isEditing ? "Modificar Servicio" : "Informacion del Servicio"}
        </CardTitle>
        <CardDescription>
          {isEditing
            ? "Actualiza los parametros, tarifas y disponibilidad de este servicio."
            : "Define los datos principales del servicio para que este disponible en contratos y agendamientos."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      Nombre descriptivo unico dentro de tu organizacion.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Descripcion Detallada *</FormLabel>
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
                      Informacion tecnica o de referencia para el personal y el cliente.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="durationMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      Duracion Estimada (minutos) *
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
                        : "Tiempo estandar de ejecucion."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                        type="text"
                        inputMode="numeric"
                        placeholder="150.000"
                        disabled={isPending}
                        className="bg-background/50 focus:bg-background font-mono"
                        value={priceInput}
                        onChange={(e) => {
                          const clean = e.target.value.replace(/\D/g, "");
                          setPriceInput(clean ? formatNumberWithDots(clean) : "");
                          field.onChange(clean ? Number(clean) : 0);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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

            {/* Puestos Requeridos */}
            <div className="space-y-3 rounded-xl border border-border/50 bg-muted/10 p-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold text-foreground">Puestos Requeridos</span>
                <span className="text-xs text-muted-foreground font-normal">(opcional)</span>
              </div>

              <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 flex items-start gap-2.5">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-blue-500" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                    Para que se usa este campo?
                  </p>
                  <p className="text-[11px] leading-relaxed text-blue-700/80 dark:text-blue-300/80">
                    Al programar una reserva de este servicio, el sistema filtrara automaticamente y
                    mostrara <strong>unicamente</strong> los colaboradores que tengan los puestos
                    aqui configurados. Si no se agrega ningun puesto, cualquier colaborador activo
                    con cobertura IPS vigente podra ser elegido para la cuadrilla.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Popover open={positionPickerOpen} onOpenChange={setPositionPickerOpen}>
                  <PopoverTrigger asChild disabled={isPending}>
                    <button
                      type="button"
                      className={cn(
                        "flex h-10 w-full items-center justify-between rounded-xl border border-input bg-background/50 px-3 py-2 text-xs transition-all duration-200 outline-none select-none",
                        "hover:border-primary/40 hover:bg-background",
                        positionPickerOpen &&
                          "border-primary/50 ring-2 ring-primary/20 bg-background",
                        isPending && "cursor-not-allowed opacity-50",
                      )}
                    >
                      <span
                        className={
                          selectedPositionIds.length > 0
                            ? "text-foreground font-medium"
                            : "text-muted-foreground"
                        }
                      >
                        {selectedPositionIds.length > 0
                          ? `${selectedPositionIds.length} puesto${selectedPositionIds.length > 1 ? "s" : ""} seleccionado${selectedPositionIds.length > 1 ? "s" : ""}`
                          : "Agregar puestos requeridos para este servicio..."}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 text-muted-foreground/70 transition-transform",
                          positionPickerOpen && "rotate-180",
                        )}
                      />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    align="start"
                    sideOffset={6}
                    className="w-[var(--radix-popover-trigger-width)] min-w-[280px] p-2 rounded-xl border border-border/80 bg-popover shadow-xl"
                  >
                    <div className="relative mb-2">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                      <Input
                        placeholder="Buscar puesto..."
                        value={positionSearchQuery}
                        onChange={(e) => setPositionSearchQuery(e.target.value)}
                        className="pl-8 text-xs h-8 bg-muted/30 border-border/60"
                        autoFocus
                      />
                    </div>

                    <div className="max-h-52 overflow-y-auto space-y-0.5 pr-1">
                      {loadingPositions ? (
                        <div className="flex items-center justify-center py-6 gap-2 text-xs text-muted-foreground">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                          Cargando puestos...
                        </div>
                      ) : filteredPositions.length === 0 ? (
                        <p className="py-4 text-center text-xs text-muted-foreground">
                          No se encontraron puestos.
                        </p>
                      ) : (
                        filteredPositions.map((position) => {
                          const isChecked = selectedPositionIds.includes(Number(position.id));
                          return (
                            <button
                              key={position.id}
                              type="button"
                              onClick={() => togglePosition(Number(position.id))}
                              className={cn(
                                "w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-all duration-150 outline-none select-none",
                                isChecked
                                  ? "bg-primary/10 text-primary font-medium"
                                  : "hover:bg-muted/60 text-foreground",
                              )}
                            >
                              <span className="truncate">{position.name}</span>
                              {isChecked && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </PopoverContent>
                </Popover>

                {selectedPositions.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedPositions.map((pos) => (
                      <span
                        key={pos.id}
                        className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-full text-[11px] font-medium bg-primary/10 text-primary border border-primary/20"
                      >
                        {pos.name}
                        <button
                          type="button"
                          onClick={() => removePosition(Number(pos.id))}
                          disabled={isPending}
                          className="h-4 w-4 rounded-full flex items-center justify-center hover:bg-primary/20 transition-colors"
                          title={`Quitar ${pos.name}`}
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground/70 pt-0.5">
                    Sin restriccion de puesto, cualquier colaborador activo con cobertura IPS puede
                    ser asignado.
                  </p>
                )}
              </div>
            </div>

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
