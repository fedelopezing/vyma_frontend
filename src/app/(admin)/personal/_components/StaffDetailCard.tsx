"use client";

import Link from "next/link";
import { StaffMember } from "@/@core";
import { StaffStatusBadge } from "./StaffStatusBadge";
import { StaffStatusDialog } from "./StaffStatusDialog";
import { DeleteStaffDialog } from "./DeleteStaffDialog";
import { StaffDocumentList } from "./StaffDocumentList";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDate, getInitials, capitalize } from "@/lib";
import {
  formatNationalId,
  formatGender,
  formatContractType,
  formatPaymentType,
  getWhatsAppLink,
} from "../_lib/formatters";
import {
  Pencil,
  RefreshCw,
  Trash2,
  User,
  Briefcase,
  BadgeDollarSign,
  IdCard,
  MapPin,
  Mail,
  Phone,
  MessageCircle,
  Calendar,
  Building,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

interface Props {
  staffMember: StaffMember;
  assignedEstablishment?: { id: string; name: string; clientId: string } | null;
}

export function StaffDetailCard({ staffMember, assignedEstablishment }: Props) {
  const fullName = capitalize(`${staffMember.firstName} ${staffMember.lastName}`);

  const addressObj =
    typeof staffMember.address === "object" && staffMember.address ? staffMember.address : null;

  // Dirección segura para renderizar texto completo
  const addressText = addressObj
    ? addressObj.displayName ||
      [
        addressObj.addressLine1 || addressObj.street,
        addressObj.district,
        addressObj.city,
        addressObj.state,
      ]
        .filter(Boolean)
        .join(", ") ||
      "-"
    : typeof staffMember.address === "string" && staffMember.address
      ? staffMember.address
      : "-";

  return (
    <div className="space-y-6">
      {/* ── CARD 1: Ficha Principal (Identidad + Acciones + Domicilio Particular) ── */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6 space-y-6">
          {/* Cabecera de Identidad y Acciones Principales */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4 min-w-0 flex-1">
              <Avatar className="h-14 w-14 shrink-0 bg-primary/10 border border-primary/20">
                <AvatarFallback className="text-xl bg-primary/10 text-primary font-bold">
                  {getInitials(staffMember.firstName, staffMember.lastName)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex items-center flex-wrap gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground break-words min-w-0">
                    {fullName}
                  </h1>
                  <StaffStatusBadge status={staffMember.status} />
                  <Badge
                    variant="outline"
                    className="text-xs font-semibold bg-primary/5 text-primary border-primary/20"
                  >
                    {typeof staffMember.position === "object" && staffMember.position !== null
                      ? staffMember.position.name
                      : staffMember.position || "Sin cargo asignado"}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground pt-0.5">
                  <div className="flex gap-1.5 items-center">
                    <IdCard className="h-3.5 w-3.5 text-muted-foreground/70" />
                    <span>CI:</span>
                    <span className="font-semibold font-mono text-foreground">
                      {formatNationalId(staffMember.nationalId)}
                    </span>
                  </div>

                  <div className="flex gap-1.5 items-center">
                    <User className="h-3.5 w-3.5 text-muted-foreground/70" />
                    <span>Género:</span>
                    <span className="font-medium text-foreground">
                      {formatGender(staffMember.gender)}
                    </span>
                  </div>

                  {staffMember.birthDate && (
                    <div className="flex gap-1.5 items-center">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                      <span>Nacimiento:</span>
                      <span className="font-medium text-foreground">
                        {formatDate(staffMember.birthDate)}
                      </span>
                    </div>
                  )}

                  {staffMember.phone && (
                    <div className="flex gap-1.5 items-center">
                      <Phone className="h-3.5 w-3.5 text-muted-foreground/70" />
                      <span>Teléfono:</span>
                      <a
                        href={getWhatsAppLink(staffMember.phone) ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-foreground hover:text-emerald-500 transition-colors"
                        title="Abrir en WhatsApp"
                      >
                        <span>{staffMember.phone}</span>
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      </a>
                    </div>
                  )}

                  {staffMember.email && (
                    <div className="flex gap-1.5 items-center min-w-0">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground/70" />
                      <span>Email:</span>
                      <span className="font-medium text-foreground break-all">
                        {staffMember.email}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Acciones */}
            <div className="flex items-center gap-2.5 shrink-0 self-start lg:self-center flex-wrap">
              <Link href={`/personal/${staffMember.id}/edit`}>
                <Button size="sm" className="font-semibold gap-1.5 text-xs h-9 shadow-xs">
                  <Pencil className="h-4 w-4" />
                  Editar Legajo
                </Button>
              </Link>

              <StaffStatusDialog
                staffId={staffMember.id}
                currentStatus={staffMember.status}
                staffName={fullName}
                trigger={
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 font-medium text-xs h-9 transition-colors"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Cambiar Estado
                  </Button>
                }
              />

              <DeleteStaffDialog
                staffId={staffMember.id}
                staffName={fullName}
                trigger={
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 font-medium text-xs h-9 border-red-500/50 text-red-500 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500 transition-all duration-200"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    Eliminar
                  </Button>
                }
              />
            </div>
          </div>

          {/* Separador */}
          <Separator className="bg-border/60" />

          {/* Domicilio Particular Registrado */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Domicilio Particular Registrado
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm bg-muted/20 border border-border/40 rounded-xl p-4">
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Departamento / Estado</p>
                <p className="font-semibold text-foreground text-xs sm:text-sm">
                  {addressObj?.state || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Distrito / Ciudad</p>
                <p className="font-semibold text-foreground text-xs sm:text-sm">
                  {addressObj?.city || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Barrio</p>
                <p className="font-semibold text-foreground text-xs sm:text-sm">
                  {addressObj?.district || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Calle y Número</p>
                <p className="font-semibold text-foreground text-xs sm:text-sm">
                  {addressObj?.addressLine1 || addressObj?.street || "-"}
                </p>
              </div>
            </div>

            {addressText && addressText !== "-" && (
              <p className="text-xs text-muted-foreground px-1">
                <span className="font-semibold text-foreground/80">Dirección Completa:</span>{" "}
                {addressText}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ── CARD 2: Información Laboral y Previsión Social ── */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold flex items-center gap-2 text-foreground">
              <Briefcase className="h-4 w-4 text-primary" />
              Información Laboral
            </h2>
            <p className="text-xs text-muted-foreground">
              Condiciones de contratación, fechas de servicio y régimen de seguridad social.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-sm bg-muted/20 border border-border/40 rounded-xl p-4">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Cargo / Puesto</p>
              <p className="font-semibold text-foreground text-xs sm:text-sm">
                {typeof staffMember.position === "object" && staffMember.position !== null
                  ? staffMember.position.name
                  : staffMember.position || "—"}
              </p>
              {typeof staffMember.position === "object" && staffMember.position?.description && (
                <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                  {staffMember.position.description}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Sucursal Asignada</p>
              {assignedEstablishment ? (
                <Link
                  href={`/clientes/${assignedEstablishment.clientId}/establecimientos/${assignedEstablishment.id}`}
                  className="font-semibold text-primary hover:underline text-xs sm:text-sm flex items-center gap-1.5"
                  title={assignedEstablishment.name}
                >
                  <Building className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{assignedEstablishment.name}</span>
                </Link>
              ) : staffMember.assignedLocation ? (
                <p className="font-semibold text-foreground text-xs sm:text-sm">
                  {staffMember.assignedLocation}
                </p>
              ) : (
                <p className="text-muted-foreground text-xs sm:text-sm">Sin sede asignada</p>
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Tipo de Contrato</p>
              <p className="font-semibold text-foreground text-xs sm:text-sm">
                {formatContractType(staffMember.contractType)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Fecha de Ingreso</p>
              <p className="font-semibold text-foreground text-xs sm:text-sm flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                {formatDate(staffMember.hireDate)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Fecha de Salida</p>
              <p className="font-semibold text-foreground text-xs sm:text-sm">
                {staffMember.terminationDate
                  ? formatDate(staffMember.terminationDate)
                  : "Indefinido / Activo"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Cobertura IPS</p>
              <div className="flex items-center gap-1.5 pt-0.5">
                <ShieldCheck
                  className={`h-4 w-4 ${staffMember.hasIpsCoverage ? "text-emerald-500" : "text-muted-foreground"}`}
                />
                <span className="font-semibold text-xs sm:text-sm text-foreground">
                  {staffMember.hasIpsCoverage ? "Con Aporte a IPS" : "Sin Cobertura IPS"}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── CARD 3: Parámetros Salariales y Pago ── */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold flex items-center gap-2 text-foreground">
              <BadgeDollarSign className="h-4 w-4 text-primary" />
              Parámetros Salariales y Pago
            </h2>
            <p className="text-xs text-muted-foreground">
              Remuneración, periodicidad y cuenta bancaria para liquidaciones.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-sm bg-muted/20 border border-border/40 rounded-xl p-4">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Salario Base</p>
              <p className="font-bold text-foreground font-mono text-sm sm:text-base">
                {formatCurrency(staffMember.baseSalary)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Tipo de Pago</p>
              <p className="font-semibold text-foreground text-xs sm:text-sm">
                {formatPaymentType(staffMember.paymentType)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Tarifa por Hora</p>
              <p className="font-semibold font-mono text-foreground text-xs sm:text-sm">
                {staffMember.hourlyRate ? formatCurrency(staffMember.hourlyRate) : "-"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Entidad Bancaria</p>
              <p className="font-semibold text-foreground text-xs sm:text-sm flex items-center gap-1.5">
                <Building className="h-3.5 w-3.5 text-muted-foreground/70" />
                {staffMember.bankName || "-"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Número de Cuenta</p>
              <p className="font-semibold font-mono text-foreground text-xs sm:text-sm flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-muted-foreground/70" />
                {staffMember.bankAccountNumber || "-"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── CARD 4: Documentos del Legajo Digital ── */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6">
          <StaffDocumentList staffId={staffMember.id} documents={staffMember.documentUrls} />
        </CardContent>
      </Card>
    </div>
  );
}
