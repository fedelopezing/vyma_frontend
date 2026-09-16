"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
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
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import dynamic from "next/dynamic";
import type { PlaceResponseDto, AddressDto } from "@/@core";
import { PlacesAutocomplete } from "@/components/ui/places-autocomplete";
import { EstablishmentSchema, type EstablishmentFormData } from "../_types";
import { createEstablishment } from "../_actions/create-establishment";
import { updateEstablishment } from "../_actions/update-establishment";
import {
  Loader2,
  MapPin,
  Building2,
  Phone,
  Mail,
  FileText,
  Compass,
  Radar,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

const OsmMap = dynamic(() => import("@/components/ui/osm-map/OsmMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[320px] rounded-xl border border-border/60 bg-muted/20 flex flex-col items-center justify-center gap-2 text-muted-foreground animate-pulse">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      <span className="text-xs font-medium">Cargando mapa interactivo OpenStreetMap...</span>
    </div>
  ),
});

interface EstablishmentFormProps {
  clientId: string;
  initialData?: EstablishmentFormData & { id: string };
  clientFiscalAddress?: AddressDto | null;
}

export function EstablishmentForm({
  clientId,
  initialData,
  clientFiscalAddress,
}: EstablishmentFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<EstablishmentFormData>({
    resolver: zodResolver(EstablishmentSchema),
    mode: "onBlur",
    defaultValues: initialData || {
      name: "",
      isHeadquarters: false,
      cadastralAccount: "",
      padronNumber: "",
      estateFincaNumber: "",
      phone: "",
      email: "",
      address: undefined,
      locationReference: "",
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
          initialData
            ? "Establecimiento actualizado correctamente"
            : "Establecimiento registrado con éxito",
        );
        await queryClient.invalidateQueries({
          queryKey: ["clients", clientId, "establishments"],
        });
        await queryClient.invalidateQueries({
          queryKey: ["all-establishments"],
        });
        router.push(
          initialData?.id
            ? `/clientes/${clientId}/establecimientos/${initialData.id}`
            : `/clientes/${clientId}`,
        );
        router.refresh();
      } else {
        toast.error(result.error || "Ocurrió un error al guardar el establecimiento");
      }
    } catch {
      toast.error("Ocurrió un error inesperado en el servidor");
    }
  };

  const geofenceRadius = useWatch({ control: form.control, name: "geofenceRadiusMeters" }) || 50;

  // Extraer y normalizar coordenadas observadas
  const watchedAddress = useWatch({ control: form.control, name: "address" });
  const watchedLat = useWatch({ control: form.control, name: "latitude" });
  const watchedLon = useWatch({ control: form.control, name: "longitude" });
  const rawWatchedLat = watchedAddress?.latitude ?? watchedLat;
  const rawWatchedLon = watchedAddress?.longitude ?? watchedLon;

  const activeLat =
    rawWatchedLat != null && !isNaN(Number(rawWatchedLat)) ? Number(rawWatchedLat) : undefined;
  const activeLon =
    rawWatchedLon != null && !isNaN(Number(rawWatchedLon)) ? Number(rawWatchedLon) : undefined;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
        {/* Banner de Dirección Fiscal del Cliente (si está disponible) */}
        {clientFiscalAddress && !initialData && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-primary uppercase tracking-wider">
                    Dirección Registrada del Cliente
                  </p>
                  <Badge
                    variant="outline"
                    className="text-[10px] bg-primary/10 text-primary border-primary/20"
                  >
                    Sugerencia
                  </Badge>
                </div>
                <p className="text-sm font-medium text-foreground">
                  {clientFiscalAddress.displayName ||
                    clientFiscalAddress.addressLine1 ||
                    "Dirección fiscal disponible"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Puedes autocompletar esta sede como Casa Matriz utilizando la ubicación fiscal del
                  cliente.
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              className="shrink-0 font-semibold text-xs gap-1.5 shadow-xs"
              onClick={() => {
                const lat = clientFiscalAddress.latitude
                  ? Number(clientFiscalAddress.latitude)
                  : undefined;
                const lon = clientFiscalAddress.longitude
                  ? Number(clientFiscalAddress.longitude)
                  : undefined;
                const normalizedFiscal = {
                  ...clientFiscalAddress,
                  latitude: lat,
                  longitude: lon,
                };
                form.setValue("address", normalizedFiscal, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                if (lat !== undefined) {
                  form.setValue("address.latitude", lat, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                  form.setValue("latitude", lat, { shouldValidate: true, shouldDirty: true });
                }
                if (lon !== undefined) {
                  form.setValue("address.longitude", lon, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                  form.setValue("longitude", lon, { shouldValidate: true, shouldDirty: true });
                }
                form.setValue("isHeadquarters", true, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                toast.info("Dirección copiada y marcada como Casa Matriz");
              }}
            >
              <Building2 className="h-3.5 w-3.5" />
              Usar para Casa Matriz
            </Button>
          </div>
        )}

        {/* 1. Información General */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              Información General
            </CardTitle>
            <CardDescription className="text-xs">
              Identificación y jerarquía del establecimiento dentro de la estructura del cliente.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">
                    Nombre del Establecimiento *
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Casa Central, Sucursal Aviadores, Centro Logístico Mariano..."
                      className="h-10 text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    Nombre descriptivo para identificar rápidamente esta sede.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Sede Central Card Toggle */}
            <FormField
              control={form.control}
              name="isHeadquarters"
              render={({ field }) => (
                <FormItem>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => field.onChange(!field.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        field.onChange(!field.value);
                      }
                    }}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer select-none",
                      field.value
                        ? "border-primary/40 bg-primary/5 ring-1 ring-primary/20 shadow-xs"
                        : "border-border/60 bg-muted/20 hover:bg-muted/40",
                    )}
                  >
                    <div className="space-y-1 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          Casa Matriz / Sede Principal
                        </span>
                        {field.value && (
                          <Badge
                            variant="outline"
                            className="text-[10px] bg-primary/10 text-primary border-primary/20 font-semibold"
                          >
                            Principal
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Marca este establecimiento si opera como la sede directiva o domicilio
                        principal del cliente.
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* 2. Contacto y Canales */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              Contacto y Canales Directos
            </CardTitle>
            <CardDescription className="text-xs">
              Datos de contacto específicos para operaciones o personal asignado a esta sede.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Teléfono de la Sede</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/70" />
                      <Input
                        placeholder="+595 21 000 000"
                        className="pl-9 h-10 text-sm"
                        {...field}
                        value={field.value || ""}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Correo Electrónico</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/70" />
                      <Input
                        type="email"
                        placeholder="sede@empresa.com"
                        className="pl-9 h-10 text-sm"
                        {...field}
                        value={field.value || ""}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* 3. Ubicación & Geocerca */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Ubicación Geográfica y Geocerca
            </CardTitle>
            <CardDescription className="text-xs">
              Búsqueda en OpenStreetMap, fijación de coordenadas y radio de marcación para
              supervisión de guardias.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Buscador de direcciones */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">
                    Dirección Física (OpenStreetMap)
                  </FormLabel>
                  <FormControl>
                    <PlacesAutocomplete
                      placeholder="Buscar calle, número o punto de interés en Asunción, Central..."
                      value={field.value?.displayName || ""}
                      onChange={(val) => {
                        field.onChange(
                          val ? { ...field.value, displayName: val, addressLine1: val } : undefined,
                        );
                      }}
                      onSelect={(place: PlaceResponseDto) => {
                        const lat = Number(place.lat);
                        const lon = Number(place.lon);
                        const updatedAddress = {
                          displayName: place.displayName,
                          addressLine1: place.addressLine1 || place.displayName,
                          addressLine2: place.addressLine2,
                          street: place.street,
                          housenumber: place.housenumber,
                          district: place.district,
                          city: place.city,
                          state: place.state,
                          postcode: place.postcode,
                          country: place.country,
                          latitude: lat,
                          longitude: lon,
                          resultType: place.resultType,
                        };
                        form.setValue("address", updatedAddress, {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                        form.setValue("address.latitude", lat, {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                        form.setValue("address.longitude", lon, {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                        form.setValue("latitude", lat, {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                        form.setValue("longitude", lon, {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                        toast.info("Ubicación y coordenadas actualizadas en el mapa");
                      }}
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    Al seleccionar una dirección, las coordenadas geográficas se sincronizarán en el
                    mapa interactivo.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Referencia de ubicación */}
            <FormField
              control={form.control}
              name="locationReference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">
                    Referencia o Indicaciones Adicionales
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Portón verde frente al supermercado, acceso lateral por calle 2..."
                      className="h-10 text-sm"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Mapa interactivo */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Compass className="h-3.5 w-3.5 text-primary" />
                  Punto de Control & Radio Perimetral
                </span>
                <span className="text-muted-foreground text-[11px]">
                  Haz clic o arrastra en el mapa para ajustar
                </span>
              </div>

              <div className="rounded-xl overflow-hidden border border-border/60 shadow-xs">
                <OsmMap
                  latitude={activeLat}
                  longitude={activeLon}
                  radiusMeters={geofenceRadius}
                  onLocationChange={(lat, lon) => {
                    const currentAddress = form.getValues("address") || {};
                    const updatedAddress = {
                      ...currentAddress,
                      latitude: lat,
                      longitude: lon,
                    };
                    form.setValue("address", updatedAddress, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    form.setValue("address.latitude", lat, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    form.setValue("address.longitude", lon, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    form.setValue("latitude", lat, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    form.setValue("longitude", lon, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                  className="h-[320px] sm:h-[360px]"
                />
              </div>

              {/* Controles de Lat/Lon y Radio Slider */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <FormField
                  control={form.control}
                  name="address.latitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground font-medium">
                        Latitud
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          placeholder="-25.2867"
                          className="h-9 text-xs font-mono"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const num = parseFloat(raw);
                            const val = raw === "" || isNaN(num) ? undefined : num;
                            field.onChange(val);
                            form.setValue("latitude", val, { shouldDirty: true });
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address.longitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground font-medium">
                        Longitud
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          placeholder="-57.6470"
                          className="h-9 text-xs font-mono"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const num = parseFloat(raw);
                            const val = raw === "" || isNaN(num) ? undefined : num;
                            field.onChange(val);
                            form.setValue("longitude", val, { shouldDirty: true });
                          }}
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
                      <div className="flex items-center justify-between">
                        <FormLabel className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                          <Radar className="h-3 w-3 text-primary" />
                          Radio Geocerca
                        </FormLabel>
                        <Badge
                          variant="outline"
                          className="text-[11px] font-semibold bg-primary/10 text-primary border-primary/20 px-1.5 py-0"
                        >
                          {field.value || 50} m
                        </Badge>
                      </div>

                      <div className="pt-2 pb-1">
                        <Slider
                          min={10}
                          max={500}
                          step={5}
                          value={[field.value || 50]}
                          onValueChange={(vals) => field.onChange(vals[0])}
                        />
                      </div>

                      {/* Preset Pills */}
                      <div className="flex items-center gap-1.5 pt-1">
                        {[30, 50, 100, 200, 300].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() =>
                              form.setValue("geofenceRadiusMeters", preset, { shouldDirty: true })
                            }
                            className={cn(
                              "text-[10px] px-2 py-0.5 rounded-md border transition-all cursor-pointer font-medium",
                              field.value === preset
                                ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                                : "bg-muted/40 hover:bg-muted text-muted-foreground border-border/60",
                            )}
                          >
                            {preset}m
                          </button>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 4. Datos Catastrales y Registrales */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Datos Catastrales y Registrales (Opcional)
            </CardTitle>
            <CardDescription className="text-xs">
              Identificadores oficiales de la propiedad para fines legales o impositivos.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="cadastralAccount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Cta. Corriente Catastral</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: 14-0234-01"
                      className="h-10 text-sm font-mono"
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
              name="padronNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Número de Padrón</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: 12458"
                      className="h-10 text-sm font-mono"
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
              name="estateFincaNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Finca</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: 8902"
                      className="h-10 text-sm font-mono"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Sticky Action Footer */}
        <div className="sticky bottom-0 z-10 -mx-4 -mb-4 sm:-mx-6 sm:-mb-6 px-6 py-4 bg-background/90 backdrop-blur-md border-t border-border/60 flex items-center justify-between gap-4 shadow-sm rounded-b-xl">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/clientes/${clientId}`)}
            disabled={form.formState.isSubmitting}
            className="text-xs gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Cancelar
          </Button>

          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground hidden sm:inline-block">
              * Campos obligatorios
            </span>
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="font-semibold text-xs h-9 px-5 shadow-xs gap-1.5"
            >
              {form.formState.isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {initialData ? "Guardar Cambios" : "Crear Establecimiento"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
