"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PlacesAutocomplete } from "@/components/ui/places-autocomplete";
import { EstablishmentSchema, type EstablishmentFormData } from "../_types";
import { createEstablishment } from "../_actions/create-establishment";
import { updateEstablishment } from "../_actions/update-establishment";
import { Loader2 } from "lucide-react";

interface EstablishmentFormProps {
  clientId: string;
  initialData?: EstablishmentFormData & { id: string };
}

export function EstablishmentForm({ clientId, initialData }: EstablishmentFormProps) {
  const router = useRouter();

  const form = useForm<EstablishmentFormData>({
    resolver: zodResolver(EstablishmentSchema),
    defaultValues: initialData || {
      name: "",
      isHeadquarters: false,
      cadastralAccount: "",
      padronNumber: "",
      estateFincaNumber: "",
      phone: "",
      email: "",
      address: "",
      locationReference: "",
      latitude: undefined,
      longitude: undefined,
      geofenceRadiusMeters: 50,
    },
  });

  const onSubmit = async (data: EstablishmentFormData) => {
    try {
      let result;
      if (initialData?.id) {
        result = await updateEstablishment(clientId, initialData.id, data);
      } else {
        result = await createEstablishment(clientId, data);
      }

      if (result.success) {
        toast.success(
          initialData ? "Establecimiento actualizado" : "Establecimiento agregado exitosamente",
        );
        router.push(`/clientes/${clientId}`);
      } else {
        toast.error(result.error || "Ocurrió un error al guardar el establecimiento");
      }
    } catch {
      toast.error("Ocurrió un error inesperado");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Nombre de la Sede *</FormLabel>
                <FormControl>
                  <Input placeholder="Ej. Planta Central, Oficina Asunción..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="isHeadquarters"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm md:col-span-2 bg-muted/20">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Sede Central</FormLabel>
                  <FormDescription>
                    Marca si este establecimiento es la oficina matriz del cliente.
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 border-b pb-2">
              Contacto y Ubicación
            </h3>
          </div>

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email de la Sede</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="sede@empresa.com..."
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Teléfono de la Sede</FormLabel>
                <FormControl>
                  <Input placeholder="+595..." {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Dirección Física</FormLabel>
                <FormControl>
                  <PlacesAutocomplete
                    placeholder="Buscar calle o punto de referencia en OpenStreetMap..."
                    {...field}
                    value={field.value || ""}
                    onSelect={(place) => {
                      form.setValue("latitude", place.lat, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                      form.setValue("longitude", place.lon, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                      toast.info("Coordenadas geográficas actualizadas desde el mapa");
                    }}
                  />
                </FormControl>
                <FormDescription>
                  Al seleccionar una dirección del mapa, las coordenadas de geocerca se autocompletarán.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="md:col-span-2 mt-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 border-b pb-2">
              Geocerca (Opcional - Fase 1)
            </h3>
          </div>

          <FormField
            control={form.control}
            name="latitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Latitud</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="any"
                    placeholder="-25.2637"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="longitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Longitud</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="any"
                    placeholder="-57.5759"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="geofenceRadiusMeters"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Radio Geocerca (metros)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="50" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end space-x-4 pt-4 border-t">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push(`/clientes/${clientId}`)}
            disabled={form.formState.isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Guardar Cambios" : "Crear Establecimiento"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
