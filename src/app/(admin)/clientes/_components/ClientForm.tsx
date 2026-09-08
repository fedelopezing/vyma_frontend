"use client";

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
import { DateInput } from "@/components/ui/date-input";
import { PlacesAutocomplete } from "@/components/ui/places-autocomplete";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ClientType, TaxCondition, BusinessForm } from "@/@core";
import type { ClientFormData } from "../_types";
import { useClientForm } from "../_hooks/use-client-form";
import { TaxpayerStatusBadge } from "./TaxpayerStatusBadge";
import { ClientFormErrorSummary } from "./ClientFormErrorSummary";
import { Loader2, User, Building2, Save } from "lucide-react";

interface ClientFormProps {
  initialData?: ClientFormData & { id: string };
}

export function ClientForm({ initialData }: ClientFormProps) {
  const {
    form,
    router,
    clientType,
    activeTab,
    setActiveTab,
    isLookingUp,
    taxpayerData,
    isLookupError,
    fiscalErrorsCount,
    contactErrorsCount,
    domicileErrorsCount,
    totalErrorsCount,
    selectClientType,
    handleNextToContact,
    handleNextToDomicile,
    onSubmit,
    onInvalid,
  } = useClientForm({ initialData });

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

                {/* Sección Fiscal y Ubicación (Opcionales) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-border/40">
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
                          <DateInput {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="fiscalAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-muted-foreground font-normal">
                          Dirección / Domicilio{" "}
                          <span className="text-xs text-muted-foreground/70">(Opcional)</span>
                        </FormLabel>
                        <FormControl>
                          <PlacesAutocomplete
                            placeholder="Av. Mariscal López 1234..."
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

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
          /* FLUJO DE PERSONA JURÍDICA / EMPRESA (WIZARD 3 TABS) */
          /* ========================================================================= */
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="fiscal" className="flex items-center justify-center gap-2">
                <span>Datos Fiscales</span>
                {fiscalErrorsCount > 0 && (
                  <span className="inline-flex items-center justify-center bg-destructive text-destructive-foreground text-[10px] font-bold h-4 min-w-4 px-1 rounded-full">
                    {fiscalErrorsCount}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="contacto" className="flex items-center justify-center gap-2">
                <span>Contacto</span>
                {contactErrorsCount > 0 && (
                  <span className="inline-flex items-center justify-center bg-destructive text-destructive-foreground text-[10px] font-bold h-4 min-w-4 px-1 rounded-full">
                    {contactErrorsCount}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="domicilio" className="flex items-center justify-center gap-2">
                <span>Domicilio Fiscal</span>
                {domicileErrorsCount > 0 && (
                  <span className="inline-flex items-center justify-center bg-destructive text-destructive-foreground text-[10px] font-bold h-4 min-w-4 px-1 rounded-full">
                    {domicileErrorsCount}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: Datos Fiscales */}
            <TabsContent value="fiscal" className="space-y-6">
              <Card className="border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Identidad Fiscal de la Empresa</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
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
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button type="button" onClick={handleNextToContact}>
                  Siguiente: Contacto
                </Button>
              </div>
            </TabsContent>

            {/* TAB 2: Contacto */}
            <TabsContent value="contacto" className="space-y-6">
              <Card className="border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Información de Contacto</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setActiveTab("fiscal")}>
                  Atrás
                </Button>
                <Button type="button" onClick={handleNextToDomicile}>
                  Siguiente: Domicilio
                </Button>
              </div>
            </TabsContent>

            {/* TAB 3: Domicilio Fiscal */}
            <TabsContent value="domicilio" className="space-y-6">
              <Card className="border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Domicilio Fiscal</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="fiscalDepartment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Departamento</FormLabel>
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
                    name="fiscalDistrict"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Distrito</FormLabel>
                        <FormControl>
                          <Input placeholder="Asunción..." {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="fiscalNeighborhood"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Barrio</FormLabel>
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
                    name="fiscalAddress"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Dirección Exacta</FormLabel>
                        <FormControl>
                          <PlacesAutocomplete
                            placeholder="Av. Mariscal López 1234..."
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

              <ClientFormErrorSummary
                totalErrorsCount={totalErrorsCount}
                isEditing={Boolean(initialData)}
              />

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => setActiveTab("contacto")}>
                  Atrás
                </Button>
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
            </TabsContent>
          </Tabs>
        )}
      </form>
    </Form>
  );
}
