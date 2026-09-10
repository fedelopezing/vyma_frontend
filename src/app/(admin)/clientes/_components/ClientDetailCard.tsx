"use client";

import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pencil, Building2, MapPin, FileText, Mail, Phone, Trash2 } from "lucide-react";
import { Client, ClientType } from "@/@core";
import { formatDate, getInitials } from "@/lib";
import { ClientTypeBadge } from "./ClientTypeBadge";
import { DeleteClientDialog } from "./DeleteClientDialog";
import { RepresentativeList } from "./RepresentativeList";
import { EstablishmentList } from "./EstablishmentList";

interface ClientDetailCardProps {
  client: Client;
}

export function ClientDetailCard({ client }: ClientDetailCardProps) {
  const isPF = client.clientType === ClientType.PERSONA_FISICA;
  const name = isPF
    ? `${client.firstName} ${client.lastName}`
    : client.fantasyName || client.businessName;

  return (
    <div className="space-y-6">
      {/* Cabecera de identidad y acciones */}
      <div className="bg-card border border-border/60 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <Avatar className="h-12 w-12 shrink-0 bg-primary/10 border border-primary/20">
              <AvatarFallback className="text-lg bg-primary/10 text-primary font-bold">
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center flex-wrap gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground break-words min-w-0">{name}</h1>
                <ClientTypeBadge type={client.clientType} />
              </div>
              {!isPF && client.businessName !== name && (
                <p className="text-sm text-muted-foreground font-medium">{client.businessName}</p>
              )}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground pt-0.5">
                <div className="flex gap-1.5 items-center">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground/70" />
                  <span>RUC:</span>
                  <span className="font-semibold font-mono text-foreground">{client.ruc}</span>
                </div>
                <div className="flex gap-1.5 items-center min-w-0">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground/70" />
                  <span>Email:</span>
                  <span className="font-medium text-foreground break-all">
                    {client.emailPrimary || "-"}
                  </span>
                </div>
                <div className="flex gap-1.5 items-center">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground/70" />
                  <span>Teléfono:</span>
                  <span className="font-medium text-foreground">{client.phone || "-"}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
            {/* Acción Principal */}
            <Link href={`/clientes/${client.id}/edit`}>
              <Button size="sm" className="font-semibold gap-1.5 text-xs h-9 shadow-xs">
                <Pencil className="h-4 w-4" />
                Editar Cliente
              </Button>
            </Link>

            {/* Acción Secundaria: Eliminar (Line-Red) */}
            <DeleteClientDialog
              clientId={client.id}
              clientName={name}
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
      </div>

      {/* Fila 1: Información Fiscal y Domicilio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card Datos Fiscales */}
        <Card className="border-border/60 shadow-xs flex flex-col justify-between">
          <CardContent className="p-6 space-y-5 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold flex items-center gap-2 text-foreground">
                  <Building2 className="h-4 w-4 text-primary" />
                  Datos Fiscales
                </h2>
                <p className="text-xs text-muted-foreground">Información legal y administrativa del cliente.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Condición IVA</p>
                  <p className="font-semibold text-foreground">{client.taxCondition}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Forma Societaria</p>
                  <p className="font-semibold text-foreground">{client.businessForm || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Tipo de Cliente</p>
                  <p className="font-semibold text-foreground">
                    {isPF ? "Persona Física" : "Persona Jurídica"}
                  </p>
                </div>
                {isPF && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Fecha de Nacimiento</p>
                    <p className="font-semibold text-foreground">{formatDate(client.birthDate)}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-border/40 bg-muted/20 flex items-center justify-between mt-4">
              <div className="min-w-0 pr-2">
                <p className="text-xs text-muted-foreground">Razón Social Registrada</p>
                <p className="font-semibold text-xs sm:text-sm text-foreground truncate">
                  {client.businessName || name}
                </p>
              </div>
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20 shrink-0">
                {client.ruc}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Card Domicilio Fiscal */}
        <Card className="border-border/60 shadow-xs flex flex-col justify-between">
          <CardContent className="p-6 space-y-5 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold flex items-center gap-2 text-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  Domicilio Fiscal
                </h2>
                <p className="text-xs text-muted-foreground">Dirección registrada ante la autoridad tributaria.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Departamento / Estado</p>
                  <p className="font-semibold text-foreground">{client.fiscalAddress?.state || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Distrito / Ciudad</p>
                  <p className="font-semibold text-foreground">{client.fiscalAddress?.city || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Barrio</p>
                  <p className="font-semibold text-foreground">{client.fiscalAddress?.district || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Calle y Número</p>
                  <p className="font-semibold text-foreground">{client.fiscalAddress?.addressLine1 || "-"}</p>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-border/40 bg-muted/20 mt-4">
              <p className="text-xs text-muted-foreground mb-0.5">Dirección Completa</p>
              <p className="font-medium text-xs sm:text-sm text-foreground truncate">
                {client.fiscalAddress?.displayName || client.fiscalAddress?.addressLine1 || "-"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fila 2: Sedes y Representantes Legales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card className="border-border/60 shadow-xs">
          <CardContent className="p-6">
            <EstablishmentList clientId={client.id} />
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardContent className="p-6">
            <RepresentativeList clientId={client.id} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
