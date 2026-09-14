"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import { PlacesAutocomplete } from "@/components/ui/places-autocomplete";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { ClientType, TaxCondition, BusinessForm } from "@/@core";
import type { PlaceResponseDto } from "@/@core";
import type { ClientFormData } from "../_types";
import { useClientForm } from "../_hooks/use-client-form";
import { TaxpayerStatusBadge } from "./TaxpayerStatusBadge";
import { ClientFormErrorSummary } from "./ClientFormErrorSummary";
import { Loader2, User, Building2, Save, MapPin, ChevronDown, Trash2, Mail } from "lucide-react";

interface ClientFormProps {
  initialData?: ClientFormData & { id: string };
}

export function ClientForm({ initialData }: ClientFormProps) {
  const {
    form,
    router,
    clientType,
    createHeadquarters,
    setCreateHeadquarters,
    setHeadquartersCoords,
    isLookingUp,
    taxpayerData,
    isLookupError,
    fiscalErrorsCount,
    contactErrorsCount,
    domicileErrorsCount,
    totalErrorsCount,
    selectClientType,
    onSubmit,
    onInvalid,
  } = useClientForm({ initialData });

  const hasInitialAddress = Boolean(
    initialData?.fiscalAddress?.addressLine1 ||
    initialData?.fiscalAddress?.displayName ||
    initialData?.fiscalAddress?.city ||
    initialData?.fiscalAddress?.state
  );
  const [isAddressOpen, setIsAddressOpen] = useState<boolean>(hasInitialAddress);

  // Auto-expandir sección si la consulta al padrón DNIT encuentra una dirección
  useEffect(() => {
    if (taxpayerData?.found && taxpayerData.address) {
      setIsAddressOpen(true);
    }
  }, [taxpayerData]);

  const fiscalAddress = form.watch("fiscalAddress");
  const addressSummary = [
    fiscalAddress?.addressLine1,
    fiscalAddress?.district,
    fiscalAddress?.city,
    fiscalAddress?.state,
  ]
    .filter(Boolean)
    .join(", ");

  const handleSelectPlace = (place: PlaceResponseDto) => {
    const addressLine1 = place.addressLine1 || place.displayName || "";
    const addressLine2 = place.addressLine2 || "";
    const street = place.street || "";
    const housenumber = place.housenumber || "";
    const district = place.district || "";
    const city = place.city || "";
    const state = place.state || "";
    const postcode = place.postcode || "";
    const country = place.country || "";
    const resultType = place.resultType || "";

    // Actualizar explícitamente cada campo registrado para notificar a los inputs
    form.setValue("fiscalAddress.displayName", place.displayName, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.addressLine1", addressLine1, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.addressLine2", addressLine2, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.street", street, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.housenumber", housenumber, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.district", district, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.city", city, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.state", state, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.postcode", postcode, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.country", country, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.latitude", place.lat, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.longitude", place.lon, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    form.setValue("fiscalAddress.resultType", resultType, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });

    // Actualizar objeto padre para observadores globales
    form.setValue(
      "fiscalAddress",
      {
        displayName: place.displayName,
        addressLine1,
        addressLine2,
        street,
        housenumber,
        district,
        city,
        state,
        postcode,
        country,
        latitude: place.lat,
        longitude: place.lon,
        resultType,
      },
      { shouldValidate: true, shouldDirty: true, shouldTouch: true },
    );

    setHeadquartersCoords({ lat: place.lat, lon: place.lon });
    setIsAddressOpen(true);
  };

  const handleClearAddress = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    form.setValue("fiscalAddress.displayName", "", { shouldDirty: true });
    form.setValue("fiscalAddress.addressLine1", "", { shouldDirty: true });
    form.setValue("fiscalAddress.addressLine2", "", { shouldDirty: true });
    form.setValue("fiscalAddress.street", "", { shouldDirty: true });
    form.setValue("fiscalAddress.housenumber", "", { shouldDirty: true });
    form.setValue("fiscalAddress.district", "", { shouldDirty: true });
    form.setValue("fiscalAddress.city", "", { shouldDirty: true });
    form.setValue("fiscalAddress.state", "", { shouldDirty: true });
    form.setValue("fiscalAddress.postcode", "", { shouldDirty: true });
    form.setValue("fiscalAddress.country", "", { shouldDirty: true });
    form.setValue("fiscalAddress.latitude", undefined, { shouldDirty: true });
    form.setValue("fiscalAddress.longitude", undefined, { shouldDirty: true });
    form.setValue("fiscalAddress.resultType", "", { shouldDirty: true });
    form.setValue(
      "fiscalAddress",
      {
        displayName: "",
        addressLine1: "",
        addressLine2: "",
        street: "",
        housenumber: "",
        district: "",
        city: "",
        state: "",
        postcode: "",
        country: "",
        latitude: undefined,
        longitude: undefined,
        resultType: "",
      },
      { shouldDirty: true, shouldValidate: true },
    );
    setHeadquartersCoords(null);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-8">
        {/* Selector Global de Tipo de Cliente */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Tipo de Cliente</CardTitle>
            <CardDescription>
              Selecciona la personería correspondiente para adaptar el registro
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="clientType"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormControl>
                    <RadioGroup
                      value={field.value}
                      onValueChange={(val) => selectClientType(val as ClientType)}
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      {/* Opción 1: Persona Física (Totalmente Clickeable) */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => selectClientType(ClientType.PERSONA_FISICA)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectClientType(ClientType.PERSONA_FISICA);
                          }
                        }}
                        className={`flex items-start space-x-3 rounded-xl p-4 border transition-all duration-200 cursor-pointer select-none ${
                          field.value === ClientType.PERSONA_FISICA
                            ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/30"
                            : "border-border/60 bg-muted/20 hover:border-border hover:bg-muted/40"
                        }`}
                      >
                        <RadioGroupItem
                          value={ClientType.PERSONA_FISICA}
                          id="type-fisica"
                          className="mt-1"
                        />
                        <div className="space-y-1 w-full">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-primary shrink-0" />
                            <span className="font-semibold text-foreground">Persona Física</span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            Para clientes particulares, profesionales independientes y consumidores
                            finales.
                          </p>
                        </div>
                      </div>

                      {/* Opción 2: Persona Jurídica (Totalmente Clickeable) */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => selectClientType(ClientType.PERSONA_JURIDICA)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectClientType(ClientType.PERSONA_JURIDICA);
                          }
                        }}
                        className={`flex items-start space-x-3 rounded-xl p-4 border transition-all duration-200 cursor-pointer select-none ${
                          field.value === ClientType.PERSONA_JURIDICA
                            ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/30"
                            : "border-border/60 bg-muted/20 hover:border-border hover:bg-muted/40"
                        }`}
                      >
                        <RadioGroupItem
                          value={ClientType.PERSONA_JURIDICA}
                          id="type-juridica"
                          className="mt-1"
                        />
                        <div className="space-y-1 w-full">
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-primary shrink-0" />
                            <span className="font-semibold text-foreground">Persona Jurídica</span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            Para empresas, organizaciones, sucursales y sociedades comerciales.
                          </p>
                        </div>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {clientType === ClientType.PERSONA_FISICA ? (
          /* ========================================================================= */
          /* FORMULARIO UNIFICADO DE PERSONA FÍSICA */
          /* ========================================================================= */
          <div className="space-y-6">
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Datos del Cliente</CardTitle>
                <CardDescription>
                  Completa los datos de identificación obligatorios (<strong>RUC/Cédula</strong>,{" "}
                  <strong>Nombres</strong> y <strong>Apellidos</strong>). El resto de la información
                  de contacto y domicilio es opcional.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Sección Principal: Identificación (Obligatorios) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                  <FormField
                    control={form.control}
                    name="ruc"
                    render={({ field }) => (
                      <FormItem className="md:col-span-1">
                        <div className="flex items-center justify-between h-5">
                          <FormLabel className="flex items-center gap-1 font-semibold text-foreground">
                            RUC / Cédula de Identidad <span className="text-destructive">*</span>
                          </FormLabel>
                          {isLookingUp && (
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground animate-pulse font-normal">
                              <Loader2 className="h-3 w-3 animate-spin text-primary" />
                              <span>Consultando...</span>
                            </span>
                          )}
                        </div>
                        <FormControl>
                          <Input
                            placeholder="Ej: 4567890 o 4567890-1"
                            {...field}
                            value={field.value || ""}
                            className="font-mono"
                            autoFocus
                          />
                        </FormControl>
                        <TaxpayerStatusBadge
                          isLookingUp={isLookingUp}
                          taxpayerData={taxpayerData}
                          isLookupError={isLookupError}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem className="md:col-span-1">
                        <div className="flex items-center justify-between h-5">
                          <FormLabel className="flex items-center gap-1 font-semibold text-foreground">
                            Nombres <span className="text-destructive">*</span>
                          </FormLabel>
                        </div>
                        <FormControl>
                          <Input
                            placeholder="Ej: Juan Carlos"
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
                    name="lastName"
                    render={({ field }) => (
                      <FormItem className="md:col-span-1">
                        <div className="flex items-center justify-between h-5">
                          <FormLabel className="flex items-center gap-1 font-semibold text-foreground">
                            Apellidos <span className="text-destructive">*</span>
                          </FormLabel>
                        </div>
                        <FormControl>
                          <Input
                            placeholder="Ej: Pérez González"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Sección de Contacto (Opcionales) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-border/40">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-muted-foreground font-normal">
                          Teléfono / WhatsApp{" "}
                          <span className="text-xs text-muted-foreground/70">(Opcional)</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ej: 0981 123456"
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
                    name="emailPrimary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-muted-foreground font-normal">
                          Correo Electrónico{" "}
                          <span className="text-xs text-muted-foreground/70">(Opcional)</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="cliente@correo.com"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Sección Fiscal y Fecha de Nacimiento (Opcionales) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-border/40">
                  <FormField
                    control={form.control}
                    name="taxCondition"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-muted-foreground font-normal">
                          Condición IVA
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={TaxCondition.IVA_10}>IVA 10% (General)</SelectItem>
                            <SelectItem value={TaxCondition.IVA_5}>IVA 5% (Reducido)</SelectItem>
                            <SelectItem value={TaxCondition.EXENTO}>Exento</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="birthDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-muted-foreground font-normal">
                          Fecha de Nacimiento{" "}
                          <span className="text-xs text-muted-foreground/70">(Opcional)</span>
                        </FormLabel>
                        <FormControl>
                          <DatePicker
                            {...field}
                            value={field.value || ""}
                            placeholder="Seleccionar fecha de nacimiento"
                            fromYear={1930}
                            toYear={new Date().getFullYear()}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Card 2: Sección Domicilio Fiscal y Sede Principal (Opcional y Colapsable) */}
            <Collapsible
              open={isAddressOpen}
              onOpenChange={setIsAddressOpen}
              className="w-full"
            >
              <Card className="border-border/60 shadow-sm overflow-hidden transition-all duration-200">
                <CollapsibleTrigger asChild>
                  <button
                    type="button"
                    className="w-full flex items-center justify-between p-5 text-left transition-colors duration-200 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 select-none group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 pr-4">
                      <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-primary/10 text-primary border border-primary/20 shrink-0 transition-transform duration-200 group-hover:scale-105">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-base font-semibold text-foreground">
                            Dirección y Domicilio
                          </span>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border/50">
                            Opcional
                          </span>
                          {addressSummary && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 max-w-[260px] truncate sm:max-w-md">
                              <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0 animate-pulse" />
                              <span className="truncate">{addressSummary}</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {addressSummary
                            ? "Dirección configurada • Clic para ver y editar detalles"
                            : "Autocompletado con Geoapify / OpenStreetMap y desglose manual (puedes omitirlo)"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors hidden sm:inline-block">
                        {isAddressOpen ? "Ocultar" : addressSummary ? "Editar" : "Agregar"}
                      </span>
                      <div className="h-8 w-8 rounded-md flex items-center justify-center bg-muted/40 group-hover:bg-muted transition-colors">
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-muted-foreground transition-transform duration-200",
                            isAddressOpen && "rotate-180 text-foreground",
                          )}
                        />
                      </div>
                    </div>
                  </button>
                </CollapsibleTrigger>

                <CollapsibleContent className="transition-all duration-200">
                  <CardContent className="pt-2 pb-6 px-6 border-t border-border/40 space-y-5">
                    {/* Buscador de Geoapify / OpenStreetMap */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="font-semibold text-foreground text-sm flex items-center gap-1.5">
                          <span>Buscar Dirección en el Mapa</span>
                          <span className="text-xs text-muted-foreground font-normal">
                            (Geoapify / OpenStreetMap)
                          </span>
                        </label>
                        {addressSummary && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleClearAddress}
                            className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-1 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Limpiar dirección</span>
                          </Button>
                        )}
                      </div>
                      <PlacesAutocomplete
                        placeholder="Buscar calle, edificio, barrio o punto de referencia en el mapa..."
                        value={form.watch("fiscalAddress.displayName") || ""}
                        onChange={(val) => {
                          form.setValue("fiscalAddress.displayName", val, { shouldDirty: true });
                          if (!val) {
                            handleClearAddress();
                          }
                        }}
                        onSelect={handleSelectPlace}
                      />
                      <p className="text-[11px] text-muted-foreground">
                        Selecciona una opción para autocompletar automáticamente el departamento,
                        ciudad, barrio y calle.
                      </p>
                    </div>

                    {/* Separador sutil con título del desglose editable */}
                    <div className="pt-2">
                      <div className="flex items-center gap-2 pb-3 border-b border-border/30">
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Datos desglosados y editables
                        </span>
                        <span className="text-[11px] text-muted-foreground/70">
                          (Puedes ajustar o corregir los valores sugeridos)
                        </span>
                      </div>

                      {/* Campos desglosados para verificación y ajuste fino */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                        <FormField
                          control={form.control}
                          name="fiscalAddress.state"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-foreground text-sm font-medium">
                                Departamento / Estado
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Ej: Central, Asunción, Alto Paraná..."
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
                          name="fiscalAddress.city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-foreground text-sm font-medium">
                                Distrito / Ciudad
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Ej: Villa Elisa, Asunción, San Lorenzo..."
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
                          name="fiscalAddress.district"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-foreground text-sm font-medium">
                                Barrio
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Ej: Picada, Villa Morra, Sajonia..."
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
                          name="fiscalAddress.addressLine1"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-foreground text-sm font-medium">
                                Calle y Número
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Ej: Río Negro 1234, Av. Mcal. López..."
                                  {...field}
                                  value={field.value || ""}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    const currentDisplay = form.getValues("fiscalAddress.displayName");
                                    if (!currentDisplay || currentDisplay === field.value) {
                                      form.setValue("fiscalAddress.displayName", e.target.value, {
                                        shouldDirty: true,
                                      });
                                    }
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="fiscalAddress.addressLine2"
                          render={({ field }) => (
                            <FormItem className="md:col-span-2">
                              <FormLabel className="text-muted-foreground text-sm font-normal">
                                Piso / Dpto / Referencia adicional{" "}
                                <span className="text-xs text-muted-foreground/70">(Opcional)</span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Ej: Edificio Curupayty, Piso 3, Apto B o Casa con portón negro..."
                                  {...field}
                                  value={field.value || ""}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Sede Principal Switch */}
                    {!initialData && (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setCreateHeadquarters(!createHeadquarters)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setCreateHeadquarters(!createHeadquarters);
                          }
                        }}
                        className={cn(
                          "mt-2 flex items-center justify-between p-3.5 rounded-lg border transition-all duration-200 cursor-pointer select-none",
                          createHeadquarters
                            ? "border-primary/40 bg-primary/5 shadow-xs ring-1 ring-primary/20"
                            : "border-border/60 bg-muted/20 hover:bg-muted/40 hover:border-border",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "h-9 w-9 rounded-lg flex items-center justify-center transition-colors shrink-0",
                              createHeadquarters
                                ? "bg-primary/15 text-primary"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            <Building2 className="h-4 w-4" />
                          </div>
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-foreground">
                                Registrar automáticamente como Sede Principal
                              </span>
                              {createHeadquarters && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary/15 text-primary">
                                  Activo
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              Crea la sede matriz con esta misma dirección y coordenadas para evitar
                              el registro manual posterior.
                            </p>
                          </div>
                        </div>
                        <Switch
                          checked={createHeadquarters}
                          onCheckedChange={setCreateHeadquarters}
                          className="ml-4 shrink-0"
                        />
                      </div>
                    )}
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            <ClientFormErrorSummary
              totalErrorsCount={totalErrorsCount}
              isEditing={Boolean(initialData)}
            />

            {/* Barra de Acciones con Atajo de Teclado F12 */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                Tip: Presiona{" "}
                <kbd className="px-1.5 py-0.5 text-[11px] font-mono bg-muted border border-border rounded shadow-xs text-foreground font-semibold">
                  F12
                </kbd>{" "}
                o{" "}
                <kbd className="px-1.5 py-0.5 text-[11px] font-mono bg-muted border border-border rounded shadow-xs text-foreground font-semibold">
                  Ctrl + Enter
                </kbd>{" "}
                para guardar al instante.
              </span>
              <div className="flex items-center space-x-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => router.push("/clientes")}
                  disabled={form.formState.isSubmitting}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="gap-2 shadow-sm font-semibold"
                >
                  {form.formState.isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>{initialData ? "Guardar Cambios" : "Guardar Cliente"}</span>
                  <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-primary-foreground/20 text-primary-foreground font-semibold ml-1">
                    F12
                  </span>
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* FLUJO DE PERSONA JURÍDICA / EMPRESA (ACORDEÓN) */
          /* ========================================================================= */
          <>
            <Accordion type="multiple" defaultValue={["fiscal", "contacto", "domicilio"]} className="w-full space-y-6">
            {/* ACCORDION ITEM 1: Datos Fiscales */}
            <AccordionItem value="fiscal" className="bg-card border border-border/60 shadow-sm rounded-xl overflow-hidden px-1">
              <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-primary/10 text-primary border border-primary/20 shrink-0 transition-transform duration-200 group-hover:scale-105">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-base font-semibold text-foreground flex items-center gap-2">
                      Identidad Fiscal de la Empresa
                      {fiscalErrorsCount > 0 && (
                        <span className="inline-flex items-center justify-center bg-destructive text-destructive-foreground text-[10px] font-bold h-4 min-w-4 px-1 rounded-full">
                          {fiscalErrorsCount}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">
                      RUC, Razón Social y detalles societarios
                    </span>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start border-t border-border/40 pt-4">
                  {/* 1. RUC Primero con búsqueda y status badge */}
                  <FormField
                    control={form.control}
                    name="ruc"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between h-5">
                          <FormLabel className="font-semibold text-foreground">RUC *</FormLabel>
                          {isLookingUp && (
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground animate-pulse font-normal">
                              <Loader2 className="h-3 w-3 animate-spin text-primary" />
                              <span>Consultando...</span>
                            </span>
                          )}
                        </div>
                        <FormControl>
                          <Input
                            placeholder="Ej: 80012345-6"
                            {...field}
                            value={field.value || ""}
                            className="font-mono"
                          />
                        </FormControl>
                        <TaxpayerStatusBadge
                          isLookingUp={isLookingUp}
                          taxpayerData={taxpayerData}
                          isLookupError={isLookupError}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* 2. Razón Social (autocompletada por la consulta del RUC) */}
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between h-5">
                          <FormLabel className="font-semibold text-foreground">
                            Razón Social *
                          </FormLabel>
                        </div>
                        <FormControl>
                          <Input placeholder="ACME S.A." {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* 3. Nombre de Fantasía */}
                  <FormField
                    control={form.control}
                    name="fantasyName"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between h-5">
                          <FormLabel>Nombre de Fantasía</FormLabel>
                        </div>
                        <FormControl>
                          <Input placeholder="Opcional..." {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* 4. Forma Societaria */}
                  <FormField
                    control={form.control}
                    name="businessForm"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between h-5">
                          <FormLabel>Forma Societaria</FormLabel>
                        </div>
                        <Select onValueChange={field.onChange} value={field.value || undefined}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={BusinessForm.SA}>S.A.</SelectItem>
                            <SelectItem value={BusinessForm.SRL}>S.R.L.</SelectItem>
                            <SelectItem value={BusinessForm.SUCURSAL_EXT}>
                              Sucursal Extranjera
                            </SelectItem>
                            <SelectItem value={BusinessForm.SIMPLE}>EAS / Simple</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* 5. Condición IVA */}
                  <FormField
                    control={form.control}
                    name="taxCondition"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between h-5">
                          <FormLabel>Condición IVA *</FormLabel>
                        </div>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={TaxCondition.IVA_10}>IVA 10%</SelectItem>
                            <SelectItem value={TaxCondition.IVA_5}>IVA 5%</SelectItem>
                            <SelectItem value={TaxCondition.EXENTO}>Exento</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* ACCORDION ITEM 2: Contacto */}
            <AccordionItem value="contacto" className="bg-card border border-border/60 shadow-sm rounded-xl overflow-hidden px-1">
              <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-primary/10 text-primary border border-primary/20 shrink-0 transition-transform duration-200 group-hover:scale-105">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-base font-semibold text-foreground flex items-center gap-2">
                      Información de Contacto
                      {contactErrorsCount > 0 && (
                        <span className="inline-flex items-center justify-center bg-destructive text-destructive-foreground text-[10px] font-bold h-4 min-w-4 px-1 rounded-full">
                          {contactErrorsCount}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">
                      Correos y teléfonos de la empresa (Opcional)
                    </span>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start border-t border-border/40 pt-4">
                  <FormField
                    control={form.control}
                    name="emailPrimary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Principal</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="contacto@empresa.com"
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
                    name="emailSecondary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Secundario</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="Opcional..."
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
                        <FormLabel>Teléfono</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="+595 981 123456"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* ACCORDION ITEM 3: Domicilio Fiscal */}
            <AccordionItem value="domicilio" className="bg-card border border-border/60 shadow-sm rounded-xl overflow-hidden px-1">
              <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-primary/10 text-primary border border-primary/20 shrink-0 transition-transform duration-200 group-hover:scale-105">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-base font-semibold text-foreground flex items-center gap-2">
                      Dirección y Domicilio Fiscal
                      {domicileErrorsCount > 0 && (
                        <span className="inline-flex items-center justify-center bg-destructive text-destructive-foreground text-[10px] font-bold h-4 min-w-4 px-1 rounded-full">
                          {domicileErrorsCount}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">
                      Ubicación de la sede principal (Opcional)
                    </span>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start border-t border-border/40 pt-4">
                  <div className="md:col-span-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-foreground text-sm">
                        Buscar Dirección Fiscal en OpenStreetMap / Geoapify
                      </label>
                      {addressSummary && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleClearAddress}
                          className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-1 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Limpiar dirección</span>
                        </Button>
                      )}
                    </div>
                    <PlacesAutocomplete
                      placeholder="Buscar calle, edificio o punto de referencia en el mapa..."
                      value={form.watch("fiscalAddress.displayName") || ""}
                      onChange={(val) => {
                        form.setValue("fiscalAddress.displayName", val, { shouldDirty: true });
                        if (!val) {
                          handleClearAddress();
                        }
                      }}
                      onSelect={handleSelectPlace}
                    />

                        {!initialData && (
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => setCreateHeadquarters(!createHeadquarters)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setCreateHeadquarters(!createHeadquarters);
                              }
                            }}
                            className={cn(
                              "mt-3 flex items-center justify-between p-3.5 rounded-lg border transition-all duration-200 cursor-pointer select-none",
                              createHeadquarters
                                ? "border-primary/40 bg-primary/5 shadow-xs ring-1 ring-primary/20"
                                : "border-border/60 bg-muted/20 hover:bg-muted/40 hover:border-border",
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={cn(
                                  "h-9 w-9 rounded-lg flex items-center justify-center transition-colors shrink-0",
                                  createHeadquarters
                                    ? "bg-primary/15 text-primary"
                                    : "bg-muted text-muted-foreground",
                                )}
                              >
                                <Building2 className="h-4 w-4" />
                              </div>
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-foreground">
                                    Registrar automáticamente como Sede Principal
                                  </span>
                                  {createHeadquarters && (
                                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary/15 text-primary">
                                      Activo
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-muted-foreground">
                                  Crea la sede matriz con esta misma dirección y coordenadas para
                                  evitar el registro manual posterior.
                                </p>
                              </div>
                            </div>
                            <Switch
                              checked={createHeadquarters}
                              onCheckedChange={setCreateHeadquarters}
                              className="ml-4 shrink-0"
                            />
                          </div>
                        )}
                  </div>

                  {/* Campos desglosados para verificación y ajuste fino */}
                  <FormField
                    control={form.control}
                    name="fiscalAddress.state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Departamento / Estado</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Asunción, Central..."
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
                    name="fiscalAddress.city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ciudad / Municipio</FormLabel>
                        <FormControl>
                          <Input placeholder="Asunción..." {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="fiscalAddress.district"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Barrio / Distrito</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Villa Morra..."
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
                    name="fiscalAddress.addressLine1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Calle y Número</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Av. Mariscal López 1234..."
                            {...field}
                            value={field.value || ""}
                            onChange={(e) => {
                              field.onChange(e);
                              const currentDisplay = form.getValues("fiscalAddress.displayName");
                              if (!currentDisplay || currentDisplay === field.value) {
                                form.setValue("fiscalAddress.displayName", e.target.value, {
                                  shouldDirty: true,
                                });
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="fiscalAddress.addressLine2"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="text-muted-foreground text-sm font-normal">
                          Piso / Dpto / Referencia adicional{" "}
                          <span className="text-xs text-muted-foreground/70">(Opcional)</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ej: Edificio Curupayty, Piso 3, Apto B o Casa con portón negro..."
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <ClientFormErrorSummary
            totalErrorsCount={totalErrorsCount}
            isEditing={Boolean(initialData)}
          />

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              Tip: Presiona{" "}
              <kbd className="px-1.5 py-0.5 text-[11px] font-mono bg-muted border border-border rounded shadow-xs text-foreground font-semibold">
                F12
              </kbd>{" "}
              o{" "}
              <kbd className="px-1.5 py-0.5 text-[11px] font-mono bg-muted border border-border rounded shadow-xs text-foreground font-semibold">
                Ctrl + Enter
              </kbd>{" "}
              para guardar al instante.
            </span>
            <div className="flex items-center space-x-3">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => router.push("/clientes")}
                    disabled={form.formState.isSubmitting}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={form.formState.isSubmitting}
                    className="gap-2 shadow-sm font-semibold"
                  >
                    {form.formState.isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    <span>{initialData ? "Guardar Cambios" : "Crear Cliente"}</span>
                    <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-primary-foreground/20 text-primary-foreground font-semibold ml-1">
                      F12
                    </span>
                  </Button>
                </div>
              </div>
            </>
        )}
      </form>
    </Form>
  );
}
