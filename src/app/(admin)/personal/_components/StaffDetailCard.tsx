"use client";

import { StaffMember } from "@/@core";
import { StaffStatusBadge } from "./StaffStatusBadge";
import { StaffStatusDialog } from "./StaffStatusDialog";
import { DeleteStaffDialog } from "./DeleteStaffDialog";
import { StaffDocumentList } from "./StaffDocumentList";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate, getInitials } from "@/lib";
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
  FileText,
  IdCard,
  MapPin,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";

interface Props {
  staffMember: StaffMember;
}

export function StaffDetailCard({ staffMember }: Props) {
  const fullName = `${staffMember.firstName} ${staffMember.lastName}`;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Columna Izquierda: Perfil Básico */}
      <div className="md:col-span-1 space-y-6">
        <div className="bg-card border border-border/60 rounded-xl p-6 flex flex-col items-center text-center space-y-4 shadow-2xs">
          <Avatar className="h-24 w-24 ring-2 ring-primary/20 bg-primary/10">
            <AvatarFallback className="text-2xl bg-primary/10 text-primary font-bold">
              {getInitials(staffMember.firstName, staffMember.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-foreground">{fullName}</h2>
            <p className="text-sm text-muted-foreground font-medium">{staffMember.position}</p>
          </div>
          <StaffStatusBadge status={staffMember.status} />

          <div className="w-full pt-4 space-y-2.5 border-t border-border/50 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <IdCard className="h-3.5 w-3.5 text-muted-foreground/70" />
                Cédula (CI):
              </span>
              <span className="font-semibold font-mono text-foreground">
                {formatNationalId(staffMember.nationalId)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground/70" />
                Sucursal:
              </span>
              <span className="font-medium text-foreground">
                {staffMember.assignedLocation || "-"}
              </span>
            </div>
          </div>

          <div className="w-full flex flex-col gap-2.5 pt-4 border-t border-border/50">
            {/* Acción Principal */}
            <Link href={`/personal/${staffMember.id}/edit`} className="w-full">
              <Button className="w-full justify-center font-semibold gap-2 shadow-2xs transition-all duration-200 hover:shadow-xs">
                <Pencil className="h-4 w-4" />
                Editar Legajo
              </Button>
            </Link>

            {/* Acciones Secundarias */}
            <div className="grid grid-cols-2 gap-2 w-full">
              <StaffStatusDialog
                staffId={staffMember.id}
                currentStatus={staffMember.status}
                staffName={fullName}
                trigger={
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-center gap-1.5 font-medium text-xs h-9 transition-colors"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Estado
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
                    className="w-full justify-center gap-1.5 font-medium text-xs h-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/30 transition-all duration-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Eliminar
                  </Button>
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Columna Derecha: Detalles (Tabs) */}
      <div className="md:col-span-2">
        <Tabs defaultValue="personales" className="w-full">
          <TabsList className="w-full justify-start border-b border-border/50 rounded-none h-12 bg-transparent p-0 gap-1">
            <TabsTrigger
              value="personales"
              className="gap-2 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none h-full px-5 font-medium text-xs transition-colors"
            >
              <User className="h-3.5 w-3.5" />
              Datos Personales
            </TabsTrigger>
            <TabsTrigger
              value="laborales"
              className="gap-2 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none h-full px-5 font-medium text-xs transition-colors"
            >
              <Briefcase className="h-3.5 w-3.5" />
              Laborales
            </TabsTrigger>
            <TabsTrigger
              value="salario"
              className="gap-2 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none h-full px-5 font-medium text-xs transition-colors"
            >
              <BadgeDollarSign className="h-3.5 w-3.5" />
              Salario
            </TabsTrigger>
            <TabsTrigger
              value="documentos"
              className="gap-2 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none h-full px-5 font-medium text-xs transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              Documentos
            </TabsTrigger>
          </TabsList>

          <div className="bg-card border rounded-lg p-6 mt-4">
            <TabsContent value="personales" className="mt-0 space-y-4">
              <h3 className="text-lg font-semibold mb-4">Información Personal</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nombres</p>
                  <p className="font-medium">{staffMember.firstName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Apellidos</p>
                  <p className="font-medium">{staffMember.lastName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Cédula</p>
                  <p className="font-medium font-mono">
                    {formatNationalId(staffMember.nationalId)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Género</p>
                  <p className="font-medium">{formatGender(staffMember.gender)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Teléfono</p>
                  {staffMember.phone ? (
                    <a
                      href={getWhatsAppLink(staffMember.phone) ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-emerald-400 transition-colors group"
                      title="Abrir en WhatsApp Web"
                    >
                      <span>{staffMember.phone}</span>
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-500 group-hover:scale-110 transition-transform shrink-0" />
                    </a>
                  ) : (
                    <p className="font-medium text-muted-foreground">-</p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{staffMember.email || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fecha de Nacimiento</p>
                  <p className="font-medium">{formatDate(staffMember.birthDate)}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Dirección</p>
                  <p className="font-medium">{staffMember.address || "-"}</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="laborales" className="mt-0 space-y-4">
              <h3 className="text-lg font-semibold mb-4">Información Laboral</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Cargo</p>
                  <p className="font-medium">{staffMember.position}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tipo de Contrato</p>
                  <p className="font-medium">{formatContractType(staffMember.contractType)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fecha de Ingreso</p>
                  <p className="font-medium">{formatDate(staffMember.hireDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fecha de Salida</p>
                  <p className="font-medium">{formatDate(staffMember.terminationDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Sucursal Asignada</p>
                  <p className="font-medium">{staffMember.assignedLocation || "-"}</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="salario" className="mt-0 space-y-4">
              <h3 className="text-lg font-semibold mb-4">Parámetros Salariales</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Salario Base</p>
                  <p className="font-medium font-mono">{formatCurrency(staffMember.baseSalary)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tipo de Pago</p>
                  <p className="font-medium">{formatPaymentType(staffMember.paymentType)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Cobertura IPS</p>
                  <p className="font-medium">{staffMember.hasIpsCoverage ? "Sí" : "No"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tarifa por Hora</p>
                  <p className="font-medium font-mono">
                    {staffMember.hourlyRate ? formatCurrency(staffMember.hourlyRate) : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Banco</p>
                  <p className="font-medium">{staffMember.bankName || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Nro. de Cuenta</p>
                  <p className="font-medium font-mono">{staffMember.bankAccountNumber || "-"}</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="documentos" className="mt-0">
              <StaffDocumentList staffId={staffMember.id} documents={staffMember.documentUrls} />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
