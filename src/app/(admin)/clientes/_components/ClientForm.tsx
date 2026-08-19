"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DateInput } from "@/components/ui/date-input";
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
import { ClientSchema, type ClientFormData } from "../_types";
import { createClient } from "../_actions/create-client";
import { updateClient } from "../_actions/update-client";
import { Loader2, AlertCircle, User, Building2, Save } from "lucide-react";

interface ClientFormProps {
  initialData?: ClientFormData & { id: string };
}

const FISCAL_FIELDS = [
  "clientType",
  "ruc",
  "businessName",
  "fantasyName",
  "taxCondition",
  "businessForm",
  "firstName",
  "lastName",
  "birthDate",
];
const CONTACT_FIELDS = ["emailPrimary", "emailSecondary", "phone"];
const DOMICILE_FIELDS = [
  "fiscalDepartment",
  "fiscalDistrict",
  "fiscalLocality",
  "fiscalNeighborhood",
  "fiscalAddress",
];

export function ClientForm({ initialData }: ClientFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("fiscal");

  const form = useForm<ClientFormData>({
    resolver: zodResolver(ClientSchema),
    defaultValues: initialData || {
      clientType: ClientType.PERSONA_FISICA,
      ruc: "",
      businessName: "",
      fantasyName: "",
      taxCondition: TaxCondition.IVA_10,
      businessForm: undefined,
      firstName: "",
      lastName: "",
      birthDate: "",
      emailPrimary: "",
      emailSecondary: "",
      phone: "",
      fiscalDepartment: "",
      fiscalDistrict: "",
      fiscalLocality: "",
      fiscalNeighborhood: "",
      fiscalAddress: "",
    },
  });

  const clientType = form.watch("clientType");
  const errors = form.formState.errors;

  const fiscalErrorsCount = FISCAL_FIELDS.filter((k) => errors[k as keyof ClientFormData]).length;
  const contactErrorsCount = CONTACT_FIELDS.filter((k) => errors[k as keyof ClientFormData]).length;
  const domicileErrorsCount = DOMICILE_FIELDS.filter(
    (k) => errors[k as keyof ClientFormData],
  ).length;
  const totalErrorsCount = fiscalErrorsCount + contactErrorsCount + domicileErrorsCount;

  const handleNextToContact = async () => {
    const valid = await form.trigger([
      "clientType",
      "ruc",
      "businessName",
      "taxCondition",
      "businessForm",
    ]);
    if (valid) {
      setActiveTab("contacto");
    } else {
      toast.error("Por favor completa los campos obligatorios de Datos Fiscales.");
    }
  };

  const handleNextToDomicile = async () => {
    const valid = await form.trigger(["emailPrimary", "emailSecondary", "phone"]);
    if (valid) {
      setActiveTab("domicilio");
    } else {
      toast.error("Por favor corrige los errores en Información de Contacto.");
    }
  };

  const onInvalid = useCallback(
    (fieldErrors: FieldErrors<ClientFormData>) => {
      toast.error("Por favor completa los campos obligatorios requeridos.");
      if (clientType === ClientType.PERSONA_JURIDICA) {
        const errorKeys = Object.keys(fieldErrors);
        if (errorKeys.some((k) => FISCAL_FIELDS.includes(k))) {
          setActiveTab("fiscal");
        } else if (errorKeys.some((k) => CONTACT_FIELDS.includes(k))) {
          setActiveTab("contacto");
        } else if (errorKeys.some((k) => DOMICILE_FIELDS.includes(k))) {
          setActiveTab("domicilio");
        }
      }
    },
    [clientType],
  );

  const onSubmit = useCallback(
    async (data: ClientFormData) => {
      try {
        const payload = { ...data };
        if (payload.clientType === ClientType.PERSONA_FISICA) {
          const fullName = `${payload.firstName || ""} ${payload.lastName || ""}`.trim();
          payload.businessName = fullName || `Cliente ${payload.ruc}`;
          payload.businessForm = undefined;
        } else {
          payload.firstName = undefined;
          payload.lastName = undefined;
          payload.birthDate = undefined;
        }

        if (!payload.birthDate?.trim()) payload.birthDate = undefined;
        if (!payload.emailPrimary?.trim()) payload.emailPrimary = undefined;
        if (!payload.emailSecondary?.trim()) payload.emailSecondary = undefined;
        if (!payload.phone?.trim()) payload.phone = undefined;
        if (!payload.fantasyName?.trim()) payload.fantasyName = undefined;
        if (!payload.fiscalDepartment?.trim()) payload.fiscalDepartment = undefined;
        if (!payload.fiscalDistrict?.trim()) payload.fiscalDistrict = undefined;
        if (!payload.fiscalLocality?.trim()) payload.fiscalLocality = undefined;
        if (!payload.fiscalNeighborhood?.trim()) payload.fiscalNeighborhood = undefined;
        if (!payload.fiscalAddress?.trim()) payload.fiscalAddress = undefined;

        let result;
        if (initialData?.id) {
          result = await updateClient(initialData.id, payload);
        } else {
          result = await createClient(payload);
        }

        if (result.success) {
          toast.success(
            initialData ? "Cliente actualizado correctamente" : "Cliente creado correctamente",
          );
          router.push("/clientes");
        } else {
          toast.error(result.error || "Ocurrió un error al guardar el cliente");
        }
      } catch {
        toast.error("Ocurrió un error inesperado");
      }
    },
    [initialData, router],
  );

  // Manejo de atajo de teclado: F12 o Ctrl+Enter / Cmd+Enter para guardar rápido
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && e.key === "Enter")) {
        e.preventDefault();
        form.handleSubmit(onSubmit, onInvalid)();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [form, onSubmit, onInvalid]);

  const selectClientType = (type: ClientType) => {
    form.setValue("clientType", type);
    if (type === ClientType.PERSONA_FISICA) {
      form.setValue("businessForm", undefined);
      form.clearErrors();
    } else {
      form.clearErrors();
      setActiveTab("fiscal");
    }
  };

  const ErrorSummary = () => {
    if (totalErrorsCount === 0) return null;
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm flex items-start gap-3 mt-6">
        <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-semibold">
            No se puede {initialData ? "actualizar" : "crear"} el cliente. Hay {totalErrorsCount}{" "}
            {totalErrorsCount === 1
              ? "campo obligatorio pendiente"
              : "campos obligatorios pendientes"}
            .
          </p>
        </div>
      </div>
    );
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="ruc"
                    render={({ field }) => (
                      <FormItem className="md:col-span-1">
                        <FormLabel className="flex items-center gap-1 font-semibold text-foreground">
                          RUC / Cédula de Identidad <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ej: 4567890 o 4567890-1"
                            {...field}
                            value={field.value || ""}
                            className="font-mono"
                            autoFocus
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem className="md:col-span-1">
                        <FormLabel className="flex items-center gap-1 font-semibold text-foreground">
                          Nombres <span className="text-destructive">*</span>
                        </FormLabel>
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
                        <FormLabel className="flex items-center gap-1 font-semibold text-foreground">
                          Apellidos <span className="text-destructive">*</span>
                        </FormLabel>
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
                          <Input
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

            <ErrorSummary />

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
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Razón Social *</FormLabel>
                        <FormControl>
                          <Input placeholder="ACME S.A." {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="businessForm"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Forma Societaria</FormLabel>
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
                  <FormField
                    control={form.control}
                    name="ruc"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>RUC *</FormLabel>
                        <FormControl>
                          <Input placeholder="80012345-6" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="fantasyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre de Fantasía</FormLabel>
                        <FormControl>
                          <Input placeholder="Opcional..." {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="taxCondition"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Condición IVA *</FormLabel>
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
                          <Input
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

              {totalErrorsCount > 0 && (
                <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-semibold">
                      No se puede {initialData ? "actualizar" : "crear"} el cliente. Hay{" "}
                      {totalErrorsCount}{" "}
                      {totalErrorsCount === 1 ? "campo con error" : "campos con errores"}.
                    </p>
                  </div>
                </div>
              )}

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
