"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { format, isValid } from "date-fns";
import { es } from "date-fns/locale";
import {
  Wrench,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  MapPin,
  Hash,
  StickyNote,
  AlertCircle,
  FileText,
  Store,
  Compass,
  Users,
  ShieldCheck,
  Crown,
  RotateCcw,
  UserCheck,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { PlacesAutocomplete } from "@/components/ui/places-autocomplete";
import { formatCurrency } from "@/lib";
import { useActiveServices } from "@/app/(admin)/clientes/_hooks/use-services";
import { useClients } from "@/app/(admin)/clientes/_hooks/use-clients";
import { useEstablishments } from "@/app/(admin)/clientes/_hooks/use-establishments";
import { useAvailability } from "../_hooks";
import { createReservation, assignStaff, priceOverride } from "../_actions";
import type { CreateReservationFormData, ReservationLocationType } from "../_types";
import type { PlaceResponseDto, StaffAssignmentRole, StaffMember } from "@/@core";

interface SelectedStaffItem {
  staffMemberId: number;
  assignmentRole: StaffAssignmentRole;
  fullName: string;
  hasIps?: boolean;
}

export function CreateReservationWizard() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Form State
  const [serviceId, setServiceId] = React.useState<number | "">("");
  const [clientId, setClientId] = React.useState<string>("");
  const [locationType, setLocationType] = React.useState<ReservationLocationType>("IN_HOUSE");
  const [establishmentId, setEstablishmentId] = React.useState<string>("");
  const [customStreet, setCustomStreet] = React.useState<string>("");
  const [customCity, setCustomCity] = React.useState<string>("");
  const [customLat, setCustomLat] = React.useState<string>("");
  const [customLng, setCustomLng] = React.useState<string>("");
  const [scheduledAt, setScheduledAt] = React.useState<string>("");
  const [notes, setNotes] = React.useState<string>("");

  // Horario de fin editable
  const [isCustomEnd, setIsCustomEnd] = React.useState(false);
  const [customEndTime, setCustomEndTime] = React.useState<string>(""); // formato HH:mm

  // Cuadrilla asignada
  const [selectedStaff, setSelectedStaff] = React.useState<SelectedStaffItem[]>([]);

  // Queries
  const { data: services, isLoading: loadingServices } = useActiveServices();
  const { data: clientsData, isLoading: loadingClients } = useClients({ limit: 100 });
  const { data: establishments, isLoading: loadingEstablishments } = useEstablishments(clientId);

  // Selected Objects
  const selectedService = React.useMemo(() => {
    if (!serviceId || !services) return null;
    return services.find((s) => Number(s.id) === Number(serviceId)) || null;
  }, [serviceId, services]);

  // Tarifa editable
  const [customPrice, setCustomPrice] = React.useState<number | "">("");
  const [isCustomPrice, setIsCustomPrice] = React.useState(false);

  // Sincronizar precio base del servicio al cambiar la selección
  const prevServiceIdRef = React.useRef<number | "">("");
  React.useEffect(() => {
    if (serviceId !== prevServiceIdRef.current) {
      prevServiceIdRef.current = serviceId;
      if (selectedService) {
        setCustomPrice(Number(selectedService.price));
        setIsCustomPrice(false);
      } else {
        setCustomPrice("");
        setIsCustomPrice(false);
      }
    }
  }, [serviceId, selectedService]);

  const effectivePrice = React.useMemo(() => {
    if (typeof customPrice === "number" && !isNaN(customPrice)) {
      return customPrice;
    }
    return Number(selectedService?.price || 0);
  }, [customPrice, selectedService]);

  const selectedClient = React.useMemo(() => {
    if (!clientId || !clientsData?.data) return null;
    return clientsData.data.find((c) => c.id === clientId) || null;
  }, [clientId, clientsData]);

  const selectedEstablishment = React.useMemo(() => {
    if (!establishmentId || !establishments) return null;
    return establishments.find((e) => e.id === establishmentId) || null;
  }, [establishmentId, establishments]);

  // Options para SearchableSelect (Estilo react-select)
  const serviceOptions = React.useMemo(() => {
    if (!services) return [];
    return services.map((s) => ({
      value: Number(s.id),
      label: s.name,
      subLabel: `${s.durationMinutes} min`,
      badge: formatCurrency(Number(s.price)),
      icon: <Wrench className="h-4 w-4" />,
      metadata: s,
    }));
  }, [services]);

  const clientOptions = React.useMemo(() => {
    if (!clientsData?.data) return [];
    return clientsData.data.map((c) => ({
      value: c.id,
      label: c.businessName,
      subLabel: `RUC: ${c.ruc}`,
      badge: c.ruc,
      icon: (
        <div className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">
          {c.businessName.charAt(0).toUpperCase()}
        </div>
      ),
      metadata: c,
    }));
  }, [clientsData]);

  // Duration & Window calculation
  const durationMinutes = selectedService?.durationMinutes || 60;

  const calculatedStartIso = React.useMemo(() => {
    if (!scheduledAt) return undefined;
    try {
      const d = new Date(scheduledAt);
      return isValid(d) ? d.toISOString() : undefined;
    } catch {
      return undefined;
    }
  }, [scheduledAt]);

  const calculatedEndIso = React.useMemo(() => {
    if (!calculatedStartIso) return undefined;
    try {
      const end = new Date(new Date(calculatedStartIso).getTime() + durationMinutes * 60000);
      return end.toISOString();
    } catch {
      return undefined;
    }
  }, [calculatedStartIso, durationMinutes]);

  // Horario final efectivo (por defecto calculado, o modificado por el usuario)
  const actualEndIso = React.useMemo(() => {
    if (!calculatedStartIso) return undefined;
    if (isCustomEnd && customEndTime) {
      try {
        const [h, m] = customEndTime.split(":").map(Number);
        const d = new Date(calculatedStartIso);
        d.setHours(h, m, 0, 0);
        return isValid(d) ? d.toISOString() : calculatedEndIso;
      } catch {
        return calculatedEndIso;
      }
    }
    return calculatedEndIso;
  }, [calculatedStartIso, isCustomEnd, customEndTime, calculatedEndIso]);

  // Sincronizar campo customEndTime al cambiar el horario de inicio o servicio
  React.useEffect(() => {
    if (calculatedEndIso && !isCustomEnd) {
      const d = new Date(calculatedEndIso);
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      setCustomEndTime(`${hh}:${mm}`);
    }
  }, [calculatedEndIso, isCustomEnd]);

  // Duración efectiva en minutos
  const effectiveDurationMinutes = React.useMemo(() => {
    if (!calculatedStartIso || !actualEndIso) return durationMinutes;
    const diff = Math.round(
      (new Date(actualEndIso).getTime() - new Date(calculatedStartIso).getTime()) / 60000,
    );
    return diff > 0 ? diff : durationMinutes;
  }, [calculatedStartIso, actualEndIso, durationMinutes]);

  const isEndAfterStart = React.useMemo(() => {
    if (!calculatedStartIso || !actualEndIso) return true;
    return new Date(actualEndIso).getTime() > new Date(calculatedStartIso).getTime();
  }, [calculatedStartIso, actualEndIso]);

  // Consulta de disponibilidad de personal en tiempo real
  const {
    data: availableStaff,
    isLoading: loadingAvailable,
    refetch: refetchAvailability,
    isFetching: fetchingAvailability,
  } = useAvailability({
    serviceId: typeof serviceId === "number" ? serviceId : undefined,
    startAt: calculatedStartIso,
    endAt: actualEndIso,
  });

  // Limpiar staff asignado al cambiar de servicio
  React.useEffect(() => {
    setSelectedStaff([]);
  }, [serviceId]);

  // Location Validation
  const isLocationValid = React.useMemo(() => {
    if (locationType === "IN_HOUSE") return true;
    if (locationType === "ESTABLISHMENT") {
      return Boolean(establishmentId && establishmentId.length > 0);
    }
    if (locationType === "CUSTOM_ADDRESS") {
      return Boolean(customStreet.trim().length >= 3 && customCity.trim().length >= 2);
    }
    return false;
  }, [locationType, establishmentId, customStreet, customCity]);

  // Validación de líderes en cuadrilla
  const hasValidStaffLead = React.useMemo(() => {
    if (selectedStaff.length === 0) return true;
    return selectedStaff.some((s) => s.assignmentRole === "LEAD");
  }, [selectedStaff]);

  const isPriceValid =
    customPrice === "" ||
    (typeof customPrice === "number" && !isNaN(customPrice) && customPrice >= 0);

  // Form Validation
  const isFormValid = Boolean(
    serviceId &&
    Number(serviceId) > 0 &&
    clientId &&
    clientId.length > 0 &&
    isLocationValid &&
    scheduledAt &&
    scheduledAt.length > 0 &&
    isEndAfterStart &&
    hasValidStaffLead &&
    isPriceValid,
  );

  const validationHint = React.useMemo(() => {
    if (!serviceId) return "Selecciona un servicio a agendar.";
    if (typeof customPrice === "number" && customPrice < 0) {
      return "La tarifa del servicio no puede ser negativa.";
    }
    if (!clientId) return "Selecciona un cliente titular.";
    if (locationType === "ESTABLISHMENT" && !establishmentId) {
      return "Selecciona la sucursal o sede del cliente.";
    }
    if (locationType === "CUSTOM_ADDRESS") {
      if (customStreet.trim().length < 3) {
        return "Ingresa la calle y número para la dirección personalizada (mín. 3 caracteres).";
      }
      if (customCity.trim().length < 2) {
        return "Ingresa la ciudad o localidad (mín. 2 caracteres).";
      }
    }
    if (!scheduledAt) return "Selecciona la fecha y hora de inicio en el calendario.";
    if (!isEndAfterStart) return "El horario de fin debe ser posterior a la hora de inicio.";
    if (!hasValidStaffLead) return "Al menos un colaborador debe tener rol de Líder (LEAD).";
    return null;
  }, [
    serviceId,
    customPrice,
    clientId,
    locationType,
    establishmentId,
    customStreet,
    customCity,
    scheduledAt,
    isEndAfterStart,
    hasValidStaffLead,
  ]);

  // Handlers para cuadrilla de colaboradores
  const toggleStaffSelection = (staff: StaffMember) => {
    setSelectedStaff((prev) => {
      const exists = prev.find((s) => s.staffMemberId === staff.id);
      if (exists) {
        const remaining = prev.filter((s) => s.staffMemberId !== staff.id);
        if (exists.assignmentRole === "LEAD" && remaining.length > 0) {
          remaining[0].assignmentRole = "LEAD";
        }
        return remaining;
      } else {
        const role: StaffAssignmentRole = prev.length === 0 ? "LEAD" : "OPERATIVE";
        return [
          ...prev,
          {
            staffMemberId: staff.id,
            assignmentRole: role,
            fullName: `${staff.firstName} ${staff.lastName}`,
            hasIps: staff.hasIpsCoverage,
          },
        ];
      }
    });
  };

  const changeStaffRole = (staffMemberId: number, newRole: StaffAssignmentRole) => {
    setSelectedStaff((prev) =>
      prev.map((s) => (s.staffMemberId === staffMemberId ? { ...s, assignmentRole: newRole } : s)),
    );
  };

  // Ajuste rápido de hora de fin
  const addMinutesToEnd = (extraMinutes: number) => {
    if (!calculatedStartIso) return;
    const baseDate = new Date(calculatedStartIso);
    const newEnd = new Date(baseDate.getTime() + (durationMinutes + extraMinutes) * 60000);
    const hh = String(newEnd.getHours()).padStart(2, "0");
    const mm = String(newEnd.getMinutes()).padStart(2, "0");
    setIsCustomEnd(true);
    setCustomEndTime(`${hh}:${mm}`);
  };

  const resetToEndDuration = () => {
    setIsCustomEnd(false);
    if (calculatedEndIso) {
      const d = new Date(calculatedEndIso);
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      setCustomEndTime(`${hh}:${mm}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || !serviceId || !clientId || !scheduledAt) {
      toast.error(validationHint || "Por favor completa los campos requeridos");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateReservationFormData = {
        serviceId: Number(serviceId),
        clientId,
        locationType,
        establishmentId: locationType === "ESTABLISHMENT" ? establishmentId : undefined,
        customAddress:
          locationType === "CUSTOM_ADDRESS"
            ? {
                street: customStreet.trim(),
                city: customCity.trim(),
                lat: customLat.trim() !== "" ? Number(customLat) : undefined,
                lng: customLng.trim() !== "" ? Number(customLng) : undefined,
              }
            : undefined,
        scheduledAt: new Date(scheduledAt).toISOString(),
        scheduledEndAt: actualEndIso,
        technicalSpecs: notes ? { notes } : undefined,
      };

      const res = await createReservation(payload);
      if (res.success) {
        // Aplicar tarifa modificada si difiere del precio base del catálogo
        if (
          isCustomPrice &&
          typeof customPrice === "number" &&
          selectedService &&
          customPrice !== Number(selectedService.price)
        ) {
          try {
            const priceRes = await priceOverride(res.data.id, {
              newPrice: customPrice,
              motive: "COMMERCIAL",
              notes: "Tarifa personalizada definida al crear la reserva",
            });
            if (!priceRes.success) {
              toast.warn(
                priceRes.error ||
                  "Reserva creada. La tarifa personalizada podrá confirmarse en la ficha.",
              );
            }
          } catch {
            toast.warn("Reserva creada. Ajuste de tarifa pendiente de confirmar.");
          }
        }

        // Asignar personal si se seleccionó cuadrilla
        if (selectedStaff.length > 0) {
          try {
            const assignRes = await assignStaff(res.data.id, {
              staffAssignments: selectedStaff.map((s) => ({
                staffMemberId: s.staffMemberId,
                assignmentRole: s.assignmentRole,
              })),
            });
            if (!assignRes.success) {
              toast.warn(
                assignRes.error ||
                  "Reserva creada. Hubo un detalle al asignar colaboradores, podrás confirmarlo en la ficha.",
              );
            }
          } catch {
            toast.warn("Reserva creada. Asignación de colaboradores pendiente de confirmar.");
          }
        }

        toast.success("Reserva creada exitosamente");
        router.push(`/reservas/${res.data.id}`);
      } else {
        toast.error(res.error || "No se pudo crear la reserva");
        setIsSubmitting(false);
      }
    } catch {
      toast.error("Error al procesar la reserva");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 2-Column Responsive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ── Left Column: Configuración de la Reserva (7 cols) ── */}
        <div className="lg:col-span-7 space-y-6">
          {/* Bloque 1: Servicio */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                  <Wrench className="h-4 w-4 text-primary" />
                  1. Servicio a Agendar <span className="text-destructive">*</span>
                </CardTitle>
                {selectedService && (
                  <Badge
                    variant={
                      isCustomPrice && customPrice !== Number(selectedService.price)
                        ? "default"
                        : "secondary"
                    }
                    className="text-xs font-mono"
                  >
                    {formatCurrency(effectivePrice)}
                  </Badge>
                )}
              </div>
              <CardDescription className="text-xs">
                Selecciona la prestación del catálogo con búsqueda instantánea para fijar la tarifa
                base y duración.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <SearchableSelect
                options={serviceOptions}
                value={serviceId || null}
                onChange={(val) => setServiceId(val ? Number(val) : "")}
                placeholder="Buscar y seleccionar servicio del catálogo..."
                searchPlaceholder="Buscar servicio por nombre, duración o precio..."
                emptyMessage="No se encontraron servicios que coincidan con la búsqueda."
                isLoading={loadingServices}
              />

              {/* Indicador con tarifa modificable del servicio seleccionado */}
              {selectedService && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs animate-in fade-in duration-150">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Wrench className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {selectedService.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Duración base:{" "}
                          {selectedService.durationMinutes} minutos
                        </span>
                        {isCustomPrice && customPrice !== Number(selectedService.price) && (
                          <span className="text-amber-600 dark:text-amber-400 font-medium">
                            • Tarifa editada (Catálogo:{" "}
                            {formatCurrency(Number(selectedService.price))})
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Editor de tarifa */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <span className="text-[11px] text-muted-foreground font-medium mr-0.5">
                      Tarifa:
                    </span>
                    <div className="relative flex items-center">
                      <span className="absolute left-2 text-[10.5px] font-mono text-muted-foreground pointer-events-none select-none">
                        Gs.
                      </span>
                      <Input
                        id="customPriceInput"
                        type="number"
                        min={0}
                        step="1000"
                        value={customPrice}
                        onChange={(e) => {
                          const val = e.target.value === "" ? "" : Number(e.target.value);
                          setCustomPrice(val);
                          setIsCustomPrice(true);
                        }}
                        className="h-8 w-32 pl-7 pr-2 text-xs font-mono font-semibold bg-background text-right"
                        placeholder="0"
                      />
                    </div>
                    {isCustomPrice && customPrice !== Number(selectedService.price) && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCustomPrice(Number(selectedService.price));
                          setIsCustomPrice(false);
                        }}
                        title="Restablecer precio oficial del catálogo"
                        className="h-8 px-2 text-[11px] text-muted-foreground hover:text-foreground gap-1"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span className="hidden md:inline">Restablecer</span>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bloque 2: Cliente y Ubicación */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Building2 className="h-4 w-4 text-primary" />
                2. Cliente y Modalidad de Ubicación <span className="text-destructive">*</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Asigna el titular de la reserva y define la modalidad de prestación (en local
                central, sucursal o domicilio).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Searchable Select Cliente */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Cliente Titular</Label>
                <SearchableSelect
                  options={clientOptions}
                  value={clientId || null}
                  onChange={(val) => {
                    setClientId(val ? String(val) : "");
                    setEstablishmentId("");
                  }}
                  placeholder="Buscar y seleccionar cliente por razón social o RUC..."
                  searchPlaceholder="Buscar cliente por razón social o RUC..."
                  emptyMessage="No se encontraron clientes registrados."
                  isLoading={loadingClients}
                />
              </div>

              {/* Selector de Modalidad de Ubicación en 3 Tiles */}
              <div className="space-y-3 pt-3 border-t border-border/40">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    Lugar de Prestación del Servicio <span className="text-destructive">*</span>
                  </Label>
                  <span className="text-[11px] text-muted-foreground hidden sm:inline">
                    {locationType === "IN_HOUSE" && "Sin traslado — Atención en sede central"}
                    {locationType === "ESTABLISHMENT" && "Traslado a sede registrada"}
                    {locationType === "CUSTOM_ADDRESS" && "Traslado a dirección a medida"}
                  </span>
                </div>

                {/* 3 Interactive Tiles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* Tile 1: IN_HOUSE */}
                  <button
                    key="tile-in-house"
                    type="button"
                    onClick={() => {
                      setLocationType("IN_HOUSE");
                      setEstablishmentId("");
                    }}
                    className={[
                      "group relative flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 outline-none",
                      "focus-visible:ring-2 focus-visible:ring-ring",
                      locationType === "IN_HOUSE"
                        ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/40"
                        : "border-border/60 bg-card hover:border-primary/30 hover:bg-muted/30",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div
                        className={[
                          "h-7 w-7 rounded-lg flex items-center justify-center transition-colors",
                          locationType === "IN_HOUSE"
                            ? "bg-primary text-primary-foreground shadow-xs shadow-primary/30"
                            : "bg-muted text-muted-foreground group-hover:text-primary",
                        ].join(" ")}
                      >
                        <Store className="h-4 w-4" />
                      </div>
                      {locationType === "IN_HOUSE" ? (
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                      ) : (
                        <span className="text-[10px] text-muted-foreground/70 font-mono">
                          Defecto
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-foreground">En Nuestro Local</p>
                    <p className="text-[10.5px] text-muted-foreground mt-0.5 leading-tight">
                      In-House / Spa. El cliente asiste a nuestras instalaciones.
                    </p>
                  </button>

                  {/* Tile 2: ESTABLISHMENT */}
                  <button
                    key="tile-establishment"
                    type="button"
                    onClick={() => setLocationType("ESTABLISHMENT")}
                    className={[
                      "group relative flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 outline-none",
                      "focus-visible:ring-2 focus-visible:ring-ring",
                      locationType === "ESTABLISHMENT"
                        ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/40"
                        : "border-border/60 bg-card hover:border-primary/30 hover:bg-muted/30",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div
                        className={[
                          "h-7 w-7 rounded-lg flex items-center justify-center transition-colors",
                          locationType === "ESTABLISHMENT"
                            ? "bg-primary text-primary-foreground shadow-xs shadow-primary/30"
                            : "bg-muted text-muted-foreground group-hover:text-primary",
                        ].join(" ")}
                      >
                        <Building2 className="h-4 w-4" />
                      </div>
                      {locationType === "ESTABLISHMENT" && (
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                      )}
                    </div>
                    <p className="text-xs font-semibold text-foreground">Sede del Cliente</p>
                    <p className="text-[10.5px] text-muted-foreground mt-0.5 leading-tight">
                      Field Service. Sucursal o planta registrada del cliente.
                    </p>
                  </button>

                  {/* Tile 3: CUSTOM_ADDRESS */}
                  <button
                    key="tile-custom-address"
                    type="button"
                    onClick={() => {
                      setLocationType("CUSTOM_ADDRESS");
                      setEstablishmentId("");
                    }}
                    className={[
                      "group relative flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 outline-none",
                      "focus-visible:ring-2 focus-visible:ring-ring",
                      locationType === "CUSTOM_ADDRESS"
                        ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/40"
                        : "border-border/60 bg-card hover:border-primary/30 hover:bg-muted/30",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div
                        className={[
                          "h-7 w-7 rounded-lg flex items-center justify-center transition-colors",
                          locationType === "CUSTOM_ADDRESS"
                            ? "bg-primary text-primary-foreground shadow-xs shadow-primary/30"
                            : "bg-muted text-muted-foreground group-hover:text-primary",
                        ].join(" ")}
                      >
                        <MapPin className="h-4 w-4" />
                      </div>
                      {locationType === "CUSTOM_ADDRESS" && (
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                      )}
                    </div>
                    <p className="text-xs font-semibold text-foreground">Dirección a Medida</p>
                    <p className="text-[10.5px] text-muted-foreground mt-0.5 leading-tight">
                      A domicilio, en obra o dirección personalizada ad-hoc.
                    </p>
                  </button>
                </div>

                {/* Detalle contextual: IN_HOUSE */}
                {locationType === "IN_HOUSE" && (
                  <div className="rounded-xl bg-primary/5 border border-primary/20 p-3 flex items-start gap-2.5 text-xs text-muted-foreground">
                    <Store className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-foreground block">
                        Atención en Nuestras Instalaciones
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        No requiere carga de dirección ni desplazamiento logístico. Ideal para
                        servicios en spa, estética o consultorios centrales.
                      </span>
                    </div>
                  </div>
                )}

                {/* Detalle contextual: ESTABLISHMENT */}
                {locationType === "ESTABLISHMENT" && (
                  <div className="space-y-2 p-3.5 rounded-xl bg-muted/20 border border-border/60">
                    <Label
                      htmlFor="establishmentSelect"
                      className="text-xs font-medium flex items-center justify-between"
                    >
                      <span className="flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-primary" />
                        Selecciona la Sucursal / Sede del Cliente{" "}
                        <span className="text-destructive">*</span>
                      </span>
                      {establishments && establishments.length > 0 && (
                        <Badge variant="outline" className="text-[10px] font-mono">
                          {establishments.length} disponible{establishments.length > 1 ? "s" : ""}
                        </Badge>
                      )}
                    </Label>

                    {!clientId ? (
                      <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>
                          Primero selecciona un cliente arriba para listar sus sucursales.
                        </span>
                      </div>
                    ) : loadingEstablishments ? (
                      <div className="flex items-center justify-center py-4 text-muted-foreground text-xs gap-2">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Cargando sucursales del cliente...
                      </div>
                    ) : establishments && establishments.length > 0 ? (
                      <Select value={establishmentId || ""} onValueChange={setEstablishmentId}>
                        <SelectTrigger
                          id="establishmentSelect"
                          className="text-xs h-9 bg-background"
                        >
                          <SelectValue placeholder="Elige la sucursal donde se realizará el servicio..." />
                        </SelectTrigger>
                        <SelectContent>
                          {establishments.map((est) => (
                            <SelectItem key={est.id} value={est.id} className="text-xs">
                              <div className="flex items-center gap-2">
                                <MapPin className="h-3 w-3 text-primary shrink-0" />
                                <span className="font-medium">{est.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="text-xs text-muted-foreground bg-muted/40 border border-dashed rounded-lg p-3 space-y-1 text-center">
                        <p className="font-medium text-foreground">
                          Este cliente no tiene sucursales registradas.
                        </p>
                        <p className="text-[11px]">
                          Puedes usar <strong>&quot;Dirección a Medida&quot;</strong> para ingresar
                          la locación puntual de atención.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Detalle contextual: CUSTOM_ADDRESS con Places Autocomplete */}
                {locationType === "CUSTOM_ADDRESS" && (
                  <div className="space-y-3 p-3.5 rounded-xl bg-muted/20 border border-border/60">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span className="text-xs font-semibold text-foreground">
                        Datos de la Dirección Personalizada
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                      <div className="sm:col-span-8 space-y-1.5">
                        <div className="flex items-center justify-between h-5">
                          <Label htmlFor="customStreet" className="text-xs font-medium">
                            Calle, Número o Referencia <span className="text-destructive">*</span>
                          </Label>
                          <span className="text-[10.5px] text-muted-foreground flex items-center gap-1 font-mono">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block" />
                            Búsqueda Places / OSM
                          </span>
                        </div>
                        <PlacesAutocomplete
                          id="customStreet"
                          placeholder="Buscar dirección en mapa o escribir calle y número..."
                          value={customStreet}
                          onChange={(val) => setCustomStreet(val)}
                          onSelect={(place: PlaceResponseDto) => {
                            const streetName =
                              place.addressLine1 ||
                              (place.street
                                ? place.housenumber
                                  ? `${place.street} ${place.housenumber}`
                                  : place.street
                                : place.displayName);
                            const cityName = place.city || place.district || place.state || "";
                            setCustomStreet(streetName);
                            if (cityName) {
                              setCustomCity(cityName);
                            }
                            if (place.lat != null) {
                              setCustomLat(String(place.lat));
                            }
                            if (place.lon != null) {
                              setCustomLng(String(place.lon));
                            }
                          }}
                          className="text-xs h-9 bg-background"
                        />
                      </div>

                      <div className="sm:col-span-4 space-y-1.5">
                        <div className="flex items-center justify-between h-5">
                          <Label htmlFor="customCity" className="text-xs font-medium">
                            Ciudad / Localidad <span className="text-destructive">*</span>
                          </Label>
                        </div>
                        <Input
                          id="customCity"
                          placeholder="Ej: Buenos Aires / Asunción"
                          value={customCity}
                          onChange={(e) => setCustomCity(e.target.value)}
                          className="text-xs h-9 bg-background"
                        />
                      </div>
                    </div>

                    {/* Coordenadas GPS opcionales */}
                    <div className="pt-2 border-t border-border/40">
                      <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5 mb-2">
                        <Compass className="h-3 w-3 text-muted-foreground" />
                        Coordenadas GPS (Opcional para navegación operativa)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label htmlFor="customLat" className="text-[11px] text-muted-foreground">
                            Latitud (-90 a 90)
                          </Label>
                          <Input
                            id="customLat"
                            type="number"
                            step="any"
                            placeholder="Ej: -25.2867"
                            value={customLat}
                            onChange={(e) => setCustomLat(e.target.value)}
                            className="text-xs h-8 bg-background font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="customLng" className="text-[11px] text-muted-foreground">
                            Longitud (-180 a 180)
                          </Label>
                          <Input
                            id="customLng"
                            type="number"
                            step="any"
                            placeholder="Ej: -57.6470"
                            value={customLng}
                            onChange={(e) => setCustomLng(e.target.value)}
                            className="text-xs h-8 bg-background font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Bloque 3: Fecha y Horario (Shadcn UI) con Inicio hasta 20:00+ y Fin Modificable */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                3. Fecha y Horario de Atención <span className="text-destructive">*</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Selecciona la fecha y hora de inicio (hasta las 20:00+ hs). El horario de fin se
                calcula automáticamente y puede ajustarse.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Selector de Fecha e Inicio */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Inicio Programado del Servicio</Label>
                <DateTimePicker
                  value={scheduledAt}
                  onChange={setScheduledAt}
                  placeholder="Elige la fecha y hora de atención..."
                />
              </div>

              {/* Panel de Horario de Fin y Ajustes */}
              {scheduledAt && calculatedStartIso && (
                <div className="rounded-xl border border-border/70 bg-card p-3.5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-border/40">
                    <div>
                      <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        Ventana de Ejecución:
                      </span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        De{" "}
                        <span className="font-mono font-semibold text-foreground">
                          {format(new Date(calculatedStartIso), "HH:mm")} hs
                        </span>{" "}
                        a{" "}
                        <span className="font-mono font-semibold text-foreground">
                          {actualEndIso ? format(new Date(actualEndIso), "HH:mm") : "--:--"} hs
                        </span>{" "}
                        ({effectiveDurationMinutes} minutos totales)
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="border-primary/30 text-primary font-mono text-xs"
                      >
                        {effectiveDurationMinutes} MIN
                      </Badge>
                      {isCustomEnd && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={resetToEndDuration}
                          className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                          title="Restablecer a la duración base del servicio"
                        >
                          <RotateCcw className="h-3 w-3 mr-1" />
                          Restablecer ({durationMinutes}m)
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Controles de modificación de fin */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Ajustar fin:
                    </span>
                    <Input
                      type="time"
                      value={customEndTime}
                      onChange={(e) => {
                        setIsCustomEnd(true);
                        setCustomEndTime(e.target.value);
                      }}
                      className="w-28 text-xs h-7 font-mono bg-background"
                    />

                    {/* Botones de ajuste rápido */}
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addMinutesToEnd(30)}
                        className="h-7 text-[10.5px] px-2"
                      >
                        +30m
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addMinutesToEnd(60)}
                        className="h-7 text-[10.5px] px-2"
                      >
                        +1h
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addMinutesToEnd(120)}
                        className="h-7 text-[10.5px] px-2"
                      >
                        +2h
                      </Button>
                    </div>

                    {!isEndAfterStart && (
                      <p className="text-[11px] text-destructive font-medium flex items-center gap-1 w-full mt-1">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        El horario final debe ser posterior al de inicio.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bloque 4: Personal y Cuadrilla Disponible */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  4. Asignación de Colaboradores (Disponibilidad en Vivo)
                </CardTitle>
                {selectedStaff.length > 0 && (
                  <Badge variant="secondary" className="text-xs font-mono">
                    {selectedStaff.length} seleccionado{selectedStaff.length > 1 ? "s" : ""}
                  </Badge>
                )}
              </div>
              <CardDescription className="text-xs">
                Selecciona quiénes cubrirán el servicio. Se muestran exclusivamente colaboradores
                activos sin solapamiento y con cobertura en este horario.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {!serviceId || !calculatedStartIso || !actualEndIso ? (
                <div className="rounded-xl border border-dashed border-border/70 p-6 text-center bg-muted/20">
                  <Clock className="h-6 w-6 text-muted-foreground/50 mx-auto mb-1.5" />
                  <p className="text-xs font-medium text-muted-foreground">
                    Define el servicio y la ventana horaria arriba para verificar colaboradores
                    disponibles.
                  </p>
                  <p className="text-[11px] text-muted-foreground/60 mt-0.5">
                    El sistema filtrará automáticamente los miembros libres sin superposición
                    horaria.
                  </p>
                </div>
              ) : loadingAvailable || fetchingAvailability ? (
                <div className="flex items-center justify-center py-8 text-xs text-muted-foreground gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Consultando disponibilidad en tiempo real...
                </div>
              ) : !availableStaff || availableStaff.length === 0 ? (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5 text-xs text-amber-600 dark:text-amber-400 flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">
                      Sin colaboradores libres en esta ventana horaria
                    </p>
                    <p className="text-[11px] opacity-85 mt-0.5">
                      No se encontraron colaboradores disponibles sin solapamientos para este
                      horario. Puedes guardar la reserva en borrador y asignar personal
                      posteriormente.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>
                      {availableStaff.length} colaborador{availableStaff.length > 1 ? "es" : ""}{" "}
                      disponible{availableStaff.length > 1 ? "s" : ""}:
                    </span>
                    <span className="text-[10.5px]">Haz clic para sumar a la cuadrilla</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                    {availableStaff.map((staff) => {
                      const isSelected = selectedStaff.some((s) => s.staffMemberId === staff.id);
                      const currentItem = selectedStaff.find((s) => s.staffMemberId === staff.id);

                      return (
                        <div
                          key={staff.id}
                          className={[
                            "p-3 rounded-xl border transition-all duration-150 flex flex-col justify-between gap-2.5 select-none",
                            isSelected
                              ? "border-primary/50 bg-primary/8 shadow-xs ring-1 ring-primary/20"
                              : "border-border/60 bg-card hover:border-primary/25 hover:bg-muted/30",
                          ].join(" ")}
                        >
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => toggleStaffSelection(staff)}
                            className="flex items-start justify-between gap-2 cursor-pointer outline-none"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={[
                                  "h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors",
                                  isSelected
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-muted-foreground",
                                ].join(" ")}
                              >
                                {staff.firstName?.charAt(0) || "U"}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-foreground truncate">
                                  {staff.firstName} {staff.lastName}
                                </p>
                                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                  {staff.hasIpsCoverage && (
                                    <span className="flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-mono">
                                      <ShieldCheck className="h-3 w-3" /> IPS
                                    </span>
                                  )}
                                  <span>ID: #{staff.id}</span>
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0 mt-0.5">
                              {isSelected ? (
                                <div className="h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                                  <UserCheck className="h-3 w-3" />
                                </div>
                              ) : (
                                <div className="h-5 w-5 rounded-full border border-border flex items-center justify-center text-muted-foreground">
                                  <Plus className="h-3 w-3" />
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Selector de rol cuando está seleccionado */}
                          {isSelected && currentItem && (
                            <div className="pt-2 border-t border-primary/20 flex items-center justify-between gap-2">
                              <span className="text-[10px] font-medium text-muted-foreground">
                                Rol:
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    changeStaffRole(staff.id, "LEAD");
                                  }}
                                  className={[
                                    "px-2 py-0.5 rounded text-[10px] font-medium transition-colors flex items-center gap-1",
                                    currentItem.assignmentRole === "LEAD"
                                      ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                                      : "bg-muted text-muted-foreground hover:text-foreground",
                                  ].join(" ")}
                                >
                                  <Crown className="h-2.5 w-2.5" />
                                  Líder
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    changeStaffRole(staff.id, "OPERATIVE");
                                  }}
                                  className={[
                                    "px-2 py-0.5 rounded text-[10px] font-medium transition-colors",
                                    currentItem.assignmentRole === "OPERATIVE"
                                      ? "bg-primary/15 text-primary border border-primary/30"
                                      : "bg-muted text-muted-foreground hover:text-foreground",
                                  ].join(" ")}
                                >
                                  Operativo
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {!hasValidStaffLead && selectedStaff.length > 0 && (
                    <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-2 text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Al menos un colaborador debe tener rol de Líder (LEAD) para la reserva.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bloque 5: Notas y Especificaciones */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <StickyNote className="h-4 w-4 text-muted-foreground" />
                5. Especificaciones Técnicas y Notas{" "}
                <span className="text-muted-foreground font-normal text-xs">(Opcional)</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Instrucciones particulares para la cuadrilla operativa, accesos especiales o
                requerimientos técnicos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                id="technicalNotes"
                placeholder="Ejemplo: Ingreso por portón trasero, requiere uso de escalera de 3 tramos y arnés..."
                rows={3}
                className="text-xs resize-none"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </CardContent>
          </Card>
        </div>

        {/* ── Right Column: Ficha de Reserva & Resumen (5 cols, sticky) ── */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-6">
          <Card className="border-border/70 shadow-md bg-card overflow-hidden">
            <div className="bg-muted/40 px-5 py-3 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Ficha de Reserva
                </h3>
              </div>
              <Badge
                variant="outline"
                className="text-[10px] bg-background font-mono border-primary/30 text-primary"
              >
                ESTADO: BORRADOR
              </Badge>
            </div>

            <CardContent className="p-5 space-y-4">
              {/* Item: Servicio */}
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-border/40">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Servicio
                  </span>
                  {selectedService ? (
                    <div>
                      <p className="text-sm font-bold text-foreground truncate mt-0.5">
                        {selectedService.name}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3" /> {effectiveDurationMinutes} minutos programados
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs italic text-muted-foreground/70 mt-0.5">
                      No seleccionado
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Tarifa Base
                  </span>
                  <p className="text-sm font-mono font-bold text-foreground mt-0.5">
                    {formatCurrency(Number(selectedService?.price || 0))}
                  </p>
                </div>
              </div>

              {/* Item: Cliente */}
              <div className="pb-3 border-b border-border/40">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Cliente Titular
                </span>
                {selectedClient ? (
                  <div className="mt-1 space-y-0.5">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {selectedClient.businessName}
                    </p>
                    <p className="text-[11px] font-mono text-muted-foreground flex items-center gap-1">
                      <Hash className="h-3 w-3" /> RUC: {selectedClient.ruc}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs italic text-muted-foreground/70 mt-0.5">No seleccionado</p>
                )}
              </div>

              {/* Item: Modalidad & Ubicación */}
              <div className="pb-3 border-b border-border/40">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Modalidad & Ubicación
                  </span>
                  {locationType === "IN_HOUSE" && (
                    <Badge
                      variant="outline"
                      className="text-[10px] bg-primary/10 text-primary border-primary/30"
                    >
                      IN-HOUSE
                    </Badge>
                  )}
                  {locationType === "ESTABLISHMENT" && (
                    <Badge
                      variant="outline"
                      className="text-[10px] bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30"
                    >
                      SEDE CLIENTE
                    </Badge>
                  )}
                  {locationType === "CUSTOM_ADDRESS" && (
                    <Badge
                      variant="outline"
                      className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                    >
                      A MEDIDA
                    </Badge>
                  )}
                </div>

                <div className="mt-1.5 space-y-1">
                  {locationType === "IN_HOUSE" && (
                    <div className="flex items-center gap-2 text-xs text-foreground font-medium">
                      <Store className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span>Instalaciones Centrales / Spa</span>
                    </div>
                  )}

                  {locationType === "ESTABLISHMENT" && (
                    <div>
                      {selectedEstablishment ? (
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-foreground flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                            <span>{selectedEstablishment.name}</span>
                          </p>
                          <p className="text-[11px] text-muted-foreground flex items-center gap-1 pl-5">
                            <MapPin className="h-2.5 w-2.5 shrink-0" />
                            Sucursal de campo
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs italic text-amber-600 dark:text-amber-400 mt-0.5">
                          Pendiente de seleccionar sucursal
                        </p>
                      )}
                    </div>
                  )}

                  {locationType === "CUSTOM_ADDRESS" && (
                    <div>
                      {customStreet || customCity ? (
                        <div className="space-y-0.5 text-xs text-foreground">
                          <p className="font-medium flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                            <span className="truncate">
                              {customStreet || "Calle sin especificar"}
                            </span>
                          </p>
                          {customCity && (
                            <p className="text-[11px] text-muted-foreground pl-5">
                              {customCity}
                              {customLat && customLng && ` (${customLat}, ${customLng})`}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs italic text-amber-600 dark:text-amber-400 mt-0.5">
                          Pendiente de ingresar dirección ad-hoc
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Item: Fecha y Horario */}
              <div className="pb-3 border-b border-border/40">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Fecha y Horario Programado
                </span>
                {scheduledAt && isValid(new Date(scheduledAt)) ? (
                  <div className="mt-1 space-y-0.5">
                    <p className="text-xs font-semibold text-foreground capitalize">
                      {format(new Date(scheduledAt), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
                    </p>
                    <p className="text-xs font-mono font-medium text-primary">
                      {format(new Date(scheduledAt), "HH:mm")} hs
                      {actualEndIso && ` - ${format(new Date(actualEndIso), "HH:mm")} hs`}
                      <span className="ml-1.5 text-muted-foreground font-normal">
                        ({effectiveDurationMinutes}m)
                      </span>
                    </p>
                  </div>
                ) : (
                  <p className="text-xs italic text-muted-foreground/70 mt-0.5">
                    Pendiente de seleccionar fecha y hora
                  </p>
                )}
              </div>

              {/* Item: Cuadrilla de Colaboradores */}
              <div className="pb-3 border-b border-border/40">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Cuadrilla Asignada
                  </span>
                  <Badge variant="outline" className="text-[10px] font-mono">
                    {selectedStaff.length} ASIGNADO{selectedStaff.length === 1 ? "" : "S"}
                  </Badge>
                </div>

                {selectedStaff.length > 0 ? (
                  <div className="mt-2 space-y-1.5">
                    {selectedStaff.map((staff) => (
                      <div
                        key={staff.staffMemberId}
                        className="flex items-center justify-between text-xs p-1.5 rounded-lg bg-muted/40 border border-border/40"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-medium text-foreground truncate">
                            {staff.fullName}
                          </span>
                          {staff.hasIps && (
                            <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                        </div>
                        <Badge
                          variant="secondary"
                          className={
                            staff.assignmentRole === "LEAD"
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px]"
                              : "text-[10px]"
                          }
                        >
                          {staff.assignmentRole === "LEAD" ? "Líder" : "Operativo"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs italic text-muted-foreground/70 mt-1">
                    Sin colaboradores pre-asignados (opcional en borrador).
                  </p>
                )}
              </div>

              {/* Total & Action */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/50">
                  <div className="space-y-0.5">
                    <span className="text-xs font-medium text-muted-foreground block">
                      Total Estimado:
                    </span>
                    {isCustomPrice &&
                      selectedService &&
                      customPrice !== Number(selectedService.price) && (
                        <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono block font-medium">
                          Tarifa modificada
                        </span>
                      )}
                  </div>
                  <span className="text-base font-bold font-mono text-foreground">
                    {formatCurrency(effectivePrice)}
                  </span>
                </div>

                {!isFormValid && (
                  <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-2.5 text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-2">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {validationHint || "Completa los datos requeridos para habilitar la reserva."}
                    </span>
                  </div>
                )}

                <div className="flex flex-col gap-2 pt-1">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={!isFormValid || isSubmitting}
                    className="w-full text-xs font-semibold gap-2 shadow-md shadow-primary/20"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creando Reserva...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Crear Reserva {selectedStaff.length > 0 ? "con Cuadrilla" : "(Borrador)"}
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push("/reservas")}
                    disabled={isSubmitting}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                    Cancelar y Volver al Listado
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
