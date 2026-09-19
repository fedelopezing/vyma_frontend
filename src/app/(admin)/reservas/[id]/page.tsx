import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Wrench,
  Building2,
  Calendar,
  Clock,
  MapPin,
  FileText,
  Users,
  ShieldCheck,
  DollarSign,
  ArrowLeft,
  History,
  Home,
  Hash,
  Tag,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { ReservationLocationType } from "@/@core";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib";

import { getReservation } from "../_actions/get-reservation";
import {
  ReservationStatusBadge,
  StatusTransitionPanel,
  PriceAuditTimeline,
} from "../_components";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Converts a UUID publicRef to a short human-readable reference like RES-7E4370AD */
function formatRef(ref: string): string {
  return `RES-${ref.substring(0, 8).toUpperCase()}`;
}

const LOCATION_TYPE_CONFIG: Record<
  ReservationLocationType,
  { label: string; color: string; icon: typeof Home }
> = {
  IN_HOUSE: {
    label: "En Sede (In-House)",
    color: "bg-primary/10 text-primary border-primary/20",
    icon: Home,
  },
  ESTABLISHMENT: {
    label: "En Establecimiento",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    icon: Building2,
  },
  CUSTOM_ADDRESS: {
    label: "Dirección Personalizada",
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    icon: MapPin,
  },
};

/** Renders a single value from technicalSpecs in a readable way */
function renderSpecValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (typeof value === "number") return value.toLocaleString("es-PY");
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return (value as unknown[]).map((v) => String(v)).join(", ");
  return JSON.stringify(value);
}

/** Converts camelCase/snake_case keys to readable labels */
function humanizeKey(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/([A-Z])/g, " $1")
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

interface ReservationDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ReservationDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const reservation = await getReservation(id);

  if (!reservation) {
    return { title: "Reserva no encontrada | Vyma Admin" };
  }

  const shortRef = formatRef(reservation.publicRef);
  return {
    title: `${shortRef} | Reservas | Vyma Admin`,
    description: `Detalle operativo de la reserva ${shortRef} para ${reservation.client?.businessName}`,
  };
}

export default async function ReservationDetailPage({
  params,
}: ReservationDetailPageProps) {
  const { id } = await params;
  const reservation = await getReservation(id);

  if (!reservation) {
    notFound();
  }

  const shortRef = formatRef(reservation.publicRef);

  const scheduledDate = (() => {
    try {
      const d = new Date(reservation.scheduledAt);
      return format(d, "EEEE, d 'de' MMMM 'de' yyyy, HH:mm", { locale: es });
    } catch {
      return reservation.scheduledAt;
    }
  })();

  const scheduledEndDate = (() => {
    if (!reservation.scheduledEndAt) return null;
    try {
      const d = new Date(reservation.scheduledEndAt);
      return format(d, "HH:mm", { locale: es });
    } catch {
      return null;
    }
  })();

  const createdDate = (() => {
    try {
      const d = new Date(reservation.createdAt);
      return format(d, "d 'de' MMMM, yyyy", { locale: es });
    } catch {
      return reservation.createdAt;
    }
  })();

  const isPriceOverridden =
    reservation.effectivePrice !== reservation.basePrice;

  const locType = reservation.locationType ?? "IN_HOUSE";
  const locConfig = LOCATION_TYPE_CONFIG[locType] ?? LOCATION_TYPE_CONFIG.IN_HOUSE;
  const LocationIcon = locConfig.icon;

  const technicalSpecs = reservation.technicalSpecs
    ? Object.entries(reservation.technicalSpecs)
    : [];

  const address = (() => {
    if (locType === "ESTABLISHMENT" && reservation.establishment) {
      return reservation.establishment.name;
    }
    if (locType === "CUSTOM_ADDRESS" && reservation.customAddress) {
      const ca = reservation.customAddress;
      return [ca.street, ca.city].filter(Boolean).join(", ");
    }
    return null;
  })();

  return (
    <div className="space-y-5">
      <BreadcrumbSetter
        items={[
          { title: "Reservas", url: "/reservas" },
          { title: shortRef, url: `/reservas/${reservation.id}` },
        ]}
      />

      {/* ── Top Header Bar ──────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/40">
        <div className="flex items-center gap-3">
          <Link href="/reservas">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground shrink-0 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-primary font-mono font-bold text-sm tracking-wide select-all">
                <Hash className="h-3.5 w-3.5 shrink-0" />
                {shortRef}
              </span>
              <ReservationStatusBadge status={reservation.status} />
            </div>

            <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {reservation.client?.businessName}
              </span>
              <span>•</span>
              <span>{reservation.service?.name}</span>
              <span>•</span>
              <span>Creada el {createdDate}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── 2-Column Grid ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-4">

          {/* ── Card 1: Ficha Operativa & Comercial ─────────────────────── */}
          <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-3 border-b border-border/40 bg-muted/20">
              <Wrench className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Ficha del Servicio &amp; Cliente
              </h2>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {/* Row 1: Servicio, Programación & Tarifa en 3 columnas */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* 1. Servicio */}
                <div className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/20 p-3 transition-colors">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Wrench className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Servicio
                    </p>
                    <p
                      className="font-semibold text-foreground text-sm leading-tight truncate mt-0.5"
                      title={reservation.service?.name}
                    >
                      {reservation.service?.name}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground mt-1">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span>{reservation.service?.durationMinutes || 60} min est.</span>
                    </p>
                  </div>
                </div>

                {/* 2. Programación */}
                <div className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/20 p-3 transition-colors">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Programación
                    </p>
                    <p className="font-semibold text-foreground text-xs sm:text-sm leading-tight capitalize truncate mt-0.5">
                      {scheduledDate}
                    </p>
                    {scheduledEndDate && (
                      <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground mt-1">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>Hasta {scheduledEndDate} hs</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* 3. Tarifa */}
                <div className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/20 p-3 transition-colors">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <DollarSign className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Tarifa Efectiva
                      </p>
                      {isPriceOverridden && (
                        <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded shrink-0">
                          Modificado
                        </span>
                      )}
                    </div>
                    <p
                      className={`font-mono font-bold text-base sm:text-lg leading-tight mt-0.5 ${
                        isPriceOverridden
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {formatCurrency(reservation.effectivePrice, reservation.currency)}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                      Base:{" "}
                      <span
                        className={`font-mono ${
                          isPriceOverridden
                            ? "line-through text-muted-foreground/70"
                            : "text-foreground/80 font-medium"
                        }`}
                      >
                        {formatCurrency(reservation.basePrice, reservation.currency)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Row 2: Cliente & Ubicación */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-border/40">
                {/* Cliente */}
                <div className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/10 p-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary mt-0.5">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-muted-foreground">Cliente</p>
                    <p className="font-semibold text-foreground text-sm leading-tight mt-0.5 truncate">
                      {reservation.client?.businessName}
                    </p>
                    <p className="text-xs font-mono text-muted-foreground mt-1">
                      RUC:{" "}
                      <span className="text-foreground/80 font-medium">
                        {reservation.client?.ruc}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Ubicación */}
                <div className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/10 p-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary mt-0.5">
                    <LocationIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Ubicación
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border ${locConfig.color}`}
                      >
                        {locConfig.label}
                      </span>
                    </div>

                    {address ? (
                      <p className="text-xs text-foreground/90 leading-relaxed font-medium">
                        {address}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Atención en sede central
                      </p>
                    )}

                    {locType === "CUSTOM_ADDRESS" && reservation.customAddress?.lat && (
                      <p className="text-[10px] text-muted-foreground font-mono">
                        📍 {(reservation.customAddress.lat as number).toFixed(6)},{" "}
                        {(reservation.customAddress.lng as number)?.toFixed(6)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Card 2: Equipo Asignado ─────────────────────────────────── */}
          <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-border/40 bg-muted/20">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">
                  Equipo Asignado
                </h2>
              </div>
              <span className="text-xs font-normal text-muted-foreground">
                {reservation.staffAssignments?.length || 0} colaborador
                {reservation.staffAssignments?.length !== 1 ? "es" : ""}
              </span>
            </div>

            <div className="p-4">
              {!reservation.staffAssignments ||
              reservation.staffAssignments.length === 0 ? (
                <div className="flex items-center gap-3 p-3.5 rounded-lg border border-dashed border-border/70 bg-muted/10 text-muted-foreground text-xs">
                  <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span>
                    Sin colaboradores asignados aún. Podés asignar personal desde el panel lateral.
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {reservation.staffAssignments.map((a) => {
                    const isLead = a.assignmentRole === "LEAD";
                    const initials =
                      [a.firstName, a.lastName]
                        .filter(Boolean)
                        .map((s) => s!.charAt(0))
                        .join("")
                        .toUpperCase() || "#";
                    const fullName = a.firstName
                      ? `${a.firstName} ${a.lastName || ""}`.trim()
                      : `Colaborador #${a.staffMemberId}`;

                    return (
                      <div
                        key={a.staffMemberId}
                        className={`flex items-center gap-3 p-2.5 rounded-lg border transition-all duration-200 ${
                          isLead
                            ? "border-amber-500/30 bg-amber-500/5"
                            : "border-border/50 bg-muted/20"
                        }`}
                      >
                        {/* Avatar */}
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shrink-0 ${
                            isLead
                              ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 ring-2 ring-amber-500/30"
                              : "bg-primary/10 text-primary ring-1 ring-primary/20"
                          }`}
                        >
                          {initials}
                        </div>

                        {/* Name + role */}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {fullName}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span
                              className={`text-[10px] font-medium ${
                                isLead
                                  ? "text-amber-600 dark:text-amber-400"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {isLead ? "Líder" : "Operativo"}
                            </span>
                            {a.complianceIpsOk && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-500">
                                <ShieldCheck className="h-2.5 w-2.5" />
                                IPS OK
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* ── Card 3: Especificaciones Técnicas (si existen) ──────────── */}
          {technicalSpecs.length > 0 && (
            <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3 border-b border-border/40 bg-muted/20">
                <FileText className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">
                  Especificaciones Técnicas
                </h2>
              </div>

              <div className="p-4">
                <div className="rounded-lg border border-border/50 overflow-hidden">
                  {technicalSpecs.map(([key, value], idx) => (
                    <div
                      key={key}
                      className={`flex items-start gap-3 px-4 py-2.5 text-xs ${
                        idx % 2 === 0 ? "bg-muted/20" : "bg-transparent"
                      } ${
                        idx < technicalSpecs.length - 1
                          ? "border-b border-border/30"
                          : ""
                      }`}
                    >
                      <div className="flex items-center gap-1.5 w-36 shrink-0">
                        <Tag className="h-3 w-3 text-muted-foreground shrink-0" />
                        <span className="text-[11px] text-muted-foreground font-medium truncate">
                          {humanizeKey(key)}
                        </span>
                      </div>
                      <span className="text-foreground/90 break-words flex-1 font-medium">
                        {typeof value === "object" && value !== null ? (
                          <pre className="font-mono text-[11px] text-muted-foreground bg-muted/40 px-2 py-1 rounded whitespace-pre-wrap">
                            {JSON.stringify(value, null, 2)}
                          </pre>
                        ) : (
                          renderSpecValue(value)
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Card 4: Historial de Tarifas ───────────────────────────── */}
          <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-3 border-b border-border/40 bg-muted/20">
              <History className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Historial de Tarifas
              </h2>
            </div>

            <div className="p-4">
              <PriceAuditTimeline
                reservationId={reservation.id}
                currency={reservation.currency}
              />
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) — Actions sticky */}
        <div className="lg:col-span-4 sticky top-6">
          <StatusTransitionPanel reservation={reservation} />
        </div>
      </div>
    </div>
  );
}
