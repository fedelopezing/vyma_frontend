"use client";

import { useEffect, useCallback } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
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
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { StaffMemberSchema, type StaffMemberFormData } from "../_types";
import { createStaff } from "../_actions/create-staff";
import { updateStaff } from "../_actions/update-staff";
import { StaffGender, ContractType, PaymentType, type PlaceResponseDto } from "@/@core";
import { formatNumberWithDots, parseFormattedNumber } from "../_lib/formatters";
import {
  User,
  Briefcase,
  BadgeDollarSign,
  Save,
  Loader2,
  AlertCircle,
  Building2,
} from "lucide-react";
import { useAllEstablishments } from "../../clientes/_hooks/use-all-establishments";
import { useActivePositions } from "../_hooks/use-active-positions";
import { BankSelect } from "./BankSelect";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  defaultValues?: Partial<StaffMemberFormData>;
  staffId?: number;
}

export function StaffForm({ defaultValues, staffId }: Props) {
  const router = useRouter();
  const { data: establishments, isLoading: isLoadingEstablishments } = useAllEstablishments();
  const { data: positions = [], isLoading: isLoadingPositions } = useActivePositions();

  const form = useForm<StaffMemberFormData>({
    resolver: zodResolver(StaffMemberSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      nationalId: "",
      gender: StaffGender.OTHER,
      phone: "",
      email: "",
      address: undefined,
      birthDate: "",
      position: defaultValues?.position ?? "",
      positionId: defaultValues?.positionId ?? undefined,
      contractType: ContractType.FULL_TIME,
      hireDate: "",
      assignedLocation: "",
      assignedEstablishmentId: "",
      baseSalary: 0,
      paymentType: PaymentType.MONTHLY,
      hasIpsCoverage: true,
      hourlyRate: undefined,
      bankName: "",
      bankAccountNumber: "",
      ...defaultValues,
    },
  });

  const onSubmit = useCallback(
    async (data: StaffMemberFormData) => {
      let positionId = data.positionId;
      if (!positionId && data.position && positions.length > 0) {
        const found = positions.find(
          (p) => p.name.trim().toLowerCase() === data.position?.trim().toLowerCase(),
        );
        if (found) {
          positionId = found.id;
        }
      }

      const payload: StaffMemberFormData = {
        ...data,
        positionId,
        phone: data.phone?.trim() || undefined,
        email: data.email?.trim() || undefined,
        address: data.address ?? undefined,
        birthDate: data.birthDate?.trim() || undefined,
        terminationDate: data.terminationDate?.trim() || undefined,
        assignedLocation: data.assignedLocation?.trim() || undefined,
        bankName: data.bankName?.trim() || undefined,
        bankAccountNumber: data.bankAccountNumber?.trim() || undefined,
      };

      const result = staffId ? await updateStaff(staffId, payload) : await createStaff(payload);

      if (result.success) {
        toast.success(`Colaborador ${staffId ? "actualizado" : "creado"} correctamente`);
        router.push("/personal");
      } else {
        const errorMsg =
          "error" in result && typeof result.error === "string"
            ? result.error
            : "Error al guardar los datos";
        toast.error(errorMsg);
      }
    },
    [staffId, router, positions],
  );

  const onInvalid = useCallback((errors: FieldErrors<StaffMemberFormData>) => {
    const count = Object.keys(errors).length;
    toast.error(
      count === 1
        ? "Por favor completa el campo obligatorio pendiente"
        : `Hay ${count} campos obligatorios pendientes o con formato inválido`,
    );
  }, []);

  // ── Atajos de Teclado (F12 o Ctrl+Enter / Cmd+Enter) ───────────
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

  const totalErrorsCount = Object.keys(form.formState.errors).length;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-8">
        <div className="space-y-6">
          {/* Card 1: Datos Personales */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2 text-foreground">
                <User className="h-4 w-4 text-primary" />
                Datos Personales
              </CardTitle>
              <CardDescription className="text-xs">
                Completa los datos de identificación obligatorios (Nombres, Apellidos y Cédula). El
                resto de la información de contacto y domicilio es opcional.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">
                        Nombres <span className="text-destructive font-bold">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value ?? ""} placeholder="Ej: Juan Carlos" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">
                        Apellidos <span className="text-destructive font-bold">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          placeholder="Ej: Pérez González"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nationalId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">
                        Cédula de Identidad <span className="text-destructive font-bold">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ""}
                          placeholder="Ej: 4.987.654"
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^\d.]/g, "");
                            field.onChange(val);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Género
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={StaffGender.MALE}>Masculino</SelectItem>
                          <SelectItem value={StaffGender.FEMALE}>Femenino</SelectItem>
                          <SelectItem value={StaffGender.OTHER}>Otro</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Teléfono / WhatsApp{" "}
                        <span className="text-xs text-muted-foreground/70 font-normal">
                          (Opcional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value || ""}
                          placeholder="Ej: +595 982 111333"
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^\d\s+-]/g, "");
                            field.onChange(val);
                          }}
                        />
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
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Correo Electrónico{" "}
                        <span className="text-xs text-muted-foreground/70 font-normal">
                          (Opcional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          {...field}
                          value={field.value || ""}
                          placeholder="colaborador@correo.com"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem className="col-span-1 md:col-span-2">
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Dirección Particular{" "}
                        <span className="text-xs text-muted-foreground/70 font-normal">
                          (Opcional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <PlacesAutocomplete
                          placeholder="Buscar calle, avenida, ciudad..."
                          value={
                            field.value?.displayName ||
                            (typeof field.value === "string" ? field.value : "")
                          }
                          onChange={(val) => {
                            field.onChange(
                              val
                                ? {
                                    ...(typeof field.value === "object" && field.value
                                      ? field.value
                                      : {}),
                                    displayName: val,
                                    addressLine1: val,
                                  }
                                : undefined,
                            );
                          }}
                          onSelect={(place: PlaceResponseDto) => {
                            field.onChange({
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
                              latitude: place.lat,
                              longitude: place.lon,
                              resultType: place.resultType || place.type,
                            });
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Fecha de Nacimiento{" "}
                        <span className="text-xs text-muted-foreground/70 font-normal">
                          (Opcional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <DatePicker
                          {...field}
                          value={field.value || ""}
                          placeholder="Seleccionar fecha de nacimiento"
                          fromYear={1940}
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

          {/* Card 2: Datos Laborales */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2 text-foreground">
                <Briefcase className="h-4 w-4 text-primary" />
                Datos Laborales
              </CardTitle>
              <CardDescription className="text-xs">
                Puesto de trabajo, tipo de vinculación laboral y fecha de ingreso en la
                organización.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="position"
                  render={({ field }) => {
                    const matchingPosition = positions.find(
                      (p) => p.name.trim().toLowerCase() === field.value?.trim().toLowerCase(),
                    );
                    const selectedValue = matchingPosition ? matchingPosition.name : field.value;
                    const isHistoric =
                      Boolean(staffId) &&
                      Boolean(field.value) &&
                      !matchingPosition;

                    return (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel className="text-sm font-medium">
                            Cargo / Puesto <span className="text-destructive font-bold">*</span>
                          </FormLabel>
                          <Link
                            href="/configuraciones/puestos/nuevo"
                            target="_blank"
                            className="text-xs text-primary hover:underline font-normal"
                          >
                            + Crear cargo
                          </Link>
                        </div>
                        {isLoadingPositions ? (
                          <Skeleton className="h-10 w-full" />
                        ) : positions && positions.length > 0 ? (
                          <Select
                            onValueChange={(val) => {
                              field.onChange(val);
                              const selected = positions.find((p) => p.name === val);
                              if (selected) {
                                form.setValue("positionId", selected.id);
                              }
                            }}
                            value={selectedValue || undefined}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecciona un cargo..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {positions.map((pos) => (
                                <SelectItem key={pos.id} value={pos.name}>
                                  {pos.name}
                                </SelectItem>
                              ))}
                              {isHistoric && field.value && (
                                <SelectItem value={field.value}>
                                  {field.value} (Histórico / Inactivo)
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        ) : (
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder="Ej: Personal de Limpieza"
                            />
                          </FormControl>
                        )}
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
                <FormField
                  control={form.control}
                  name="contractType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Tipo de Contrato
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={ContractType.FULL_TIME}>Tiempo Completo</SelectItem>
                          <SelectItem value={ContractType.PART_TIME}>Medio Tiempo</SelectItem>
                          <SelectItem value={ContractType.CASUAL}>Ocasional / Eventual</SelectItem>
                          <SelectItem value={ContractType.CONTRACTOR}>
                            Contratista / Servicios
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hireDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">
                        Fecha de Ingreso <span className="text-destructive font-bold">*</span>
                      </FormLabel>
                      <FormControl>
                        <DatePicker
                          {...field}
                          value={field.value || ""}
                          placeholder="Seleccionar fecha de ingreso"
                          fromYear={1980}
                          toYear={new Date().getFullYear() + 1}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="assignedEstablishmentId"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel className="text-sm font-medium text-muted-foreground">
                          Sucursal Asignada{" "}
                          <span className="text-xs text-muted-foreground/70 font-normal">
                            (Opcional)
                          </span>
                        </FormLabel>
                        {field.value && field.value !== "none" && (
                          <button
                            type="button"
                            onClick={() => {
                              field.onChange("");
                              form.setValue("assignedLocation", "");
                            }}
                            className="text-[11px] text-muted-foreground hover:text-foreground underline cursor-pointer"
                          >
                            Quitar asignación
                          </button>
                        )}
                      </div>
                      <Select
                        value={field.value || "none"}
                        onValueChange={(val) => {
                          if (val === "none" || !val) {
                            field.onChange("");
                            form.setValue("assignedLocation", "");
                          } else {
                            field.onChange(val);
                            const est = establishments?.find((e) => e.id === val);
                            if (est) {
                              const clientName =
                                est.client?.fantasyName || est.client?.businessName || "";
                              const locName = clientName ? `${est.name} • ${clientName}` : est.name;
                              form.setValue("assignedLocation", locName);
                            }
                          }
                        }}
                        disabled={isLoadingEstablishments}
                      >
                        <FormControl>
                          <SelectTrigger className="min-h-10 h-auto py-2 text-sm text-left">
                            <SelectValue
                              placeholder={
                                isLoadingEstablishments
                                  ? "Cargando sucursales..."
                                  : "Seleccionar sucursal..."
                              }
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-72">
                          <SelectItem value="none" className="text-muted-foreground">
                            -- Sin sucursal asignada --
                          </SelectItem>
                          {establishments?.map((est) => {
                            const clientName =
                              est.client?.fantasyName || est.client?.businessName || "Cliente";
                            return (
                              <SelectItem
                                key={est.id}
                                value={est.id}
                                className="cursor-pointer py-2"
                              >
                                <div className="flex flex-col items-start gap-0.5">
                                  <div className="flex items-center gap-1.5 font-medium text-foreground">
                                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                                    <span>{est.name}</span>
                                    {est.isHeadquarters && (
                                      <span className="text-[10px] px-1.5 py-0.2 rounded font-semibold bg-primary/10 text-primary border border-primary/20">
                                        Casa Matriz
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    Cliente:{" "}
                                    <strong className="text-foreground/80">{clientName}</strong>
                                    {est.address?.city ? ` (${est.address.city})` : ""}
                                  </span>
                                </div>
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {staffId && (
                  <FormField
                    control={form.control}
                    name="terminationDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-muted-foreground">
                          Fecha de Salida{" "}
                          <span className="text-xs text-muted-foreground/70 font-normal">
                            (Opcional)
                          </span>
                        </FormLabel>
                        <FormControl>
                          <DatePicker
                            {...field}
                            value={field.value || ""}
                            placeholder="Seleccionar fecha de salida"
                            fromYear={1980}
                            toYear={new Date().getFullYear() + 2}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Salario & Banco */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2 text-foreground">
                <BadgeDollarSign className="h-4 w-4 text-primary" />
                Salario & Banco
              </CardTitle>
              <CardDescription className="text-xs">
                Estructura salarial, método de pago y datos bancarios para liquidación de haberes.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="baseSalary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">
                        Salario Base (PYG) <span className="text-destructive font-bold">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Ej: 3.000.000"
                          value={formatNumberWithDots(field.value)}
                          onChange={(e) => {
                            const parsed = parseFormattedNumber(e.target.value);
                            field.onChange(parsed);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="paymentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Tipo de Pago
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={PaymentType.MONTHLY}>Mensual</SelectItem>
                          <SelectItem value={PaymentType.BIWEEKLY}>Quincenal</SelectItem>
                          <SelectItem value={PaymentType.HOURLY}>Por Hora</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hasIpsCoverage"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-xl border border-border/60 bg-muted/10 p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm font-semibold text-foreground">
                          Cobertura IPS
                        </FormLabel>
                        <p className="text-xs text-muted-foreground">
                          Inscripción y aporte al seguro social obligatorio
                        </p>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hourlyRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Tarifa por Hora{" "}
                        <span className="text-xs text-muted-foreground/70 font-normal">
                          (Opcional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Ej: 25.000"
                          value={formatNumberWithDots(field.value)}
                          onChange={(e) => {
                            const parsed = parseFormattedNumber(e.target.value);
                            field.onChange(parsed);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bankName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Banco{" "}
                        <span className="text-xs text-muted-foreground/70 font-normal">
                          (Opcional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <BankSelect
                          value={field.value}
                          onChange={field.onChange}
                          disabled={form.formState.isSubmitting}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bankAccountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-muted-foreground">
                        Número de Cuenta{" "}
                        <span className="text-xs text-muted-foreground/70 font-normal">
                          (Opcional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} placeholder="Ej: 1234567890" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Resumen de errores pendientes */}
        {totalErrorsCount > 0 && (
          <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive text-sm flex items-start gap-3">
            <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <p className="font-semibold">
                No se puede {staffId ? "actualizar" : "crear"} el colaborador. Hay{" "}
                {totalErrorsCount}{" "}
                {totalErrorsCount === 1
                  ? "campo obligatorio pendiente o con formato inválido"
                  : "campos obligatorios pendientes o con formato inválido"}
                .
              </p>
            </div>
          </div>
        )}

        {/* Footer con atajos de guardado rápido y acciones */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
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

          <div className="flex items-center space-x-3 self-end sm:self-center">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push("/personal")}
              disabled={form.formState.isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="gap-2 shadow-xs font-semibold"
            >
              {form.formState.isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{staffId ? "Guardar Cambios" : "Guardar Colaborador"}</span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-primary-foreground/20 text-primary-foreground font-semibold ml-1">
                F12
              </span>
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
