"use client";

import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Pencil, MapPin, FileText, Mail, Phone, Trash2, Calendar } from "lucide-react";
import { Client, ClientType } from "@/@core";
import { formatDate, getInitials, capitalize } from "@/lib";
import { ClientTypeBadge } from "./ClientTypeBadge";
import { DeleteClientDialog } from "./DeleteClientDialog";
import { RepresentativeList } from "./RepresentativeList";
import { EstablishmentList } from "./EstablishmentList";

interface ClientDetailCardProps {
  client: Client;
}

export function ClientDetailCard({ client }: ClientDetailCardProps) {
  const isPF = client.clientType === ClientType.PERSONA_FISICA;
  const rawName = isPF
    ? `${client.firstName || ""} ${client.lastName || ""}`.trim()
    : client.fantasyName || client.businessName;
  const name = capitalize(rawName);

  return (
    <div className="space-y-6">
      {/* CARD 1: Ficha Principal del Cliente (Identidad + Datos Fiscales + Domicilio) */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6 space-y-6">
          {/* Cabecera de identidad y acciones */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4 min-w-0 flex-1">
              <Avatar className="h-14 w-14 shrink-0 bg-primary/10 border border-primary/20">
                <AvatarFallback className="text-xl bg-primary/10 text-primary font-bold">
                  {getInitials(name)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex items-center flex-wrap gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground break-words min-w-0">
                    {name}
                  </h1>
                  {client.businessForm && (
                    <Badge
                      variant="outline"
                      className="text-xs font-semibold bg-primary/5 text-primary border-primary/20"
                    >
                      {client.businessForm}
                    </Badge>
                  )}
                  <ClientTypeBadge type={client.clientType} />
                  {client.taxCondition && (
                    <Badge
                      variant="outline"
                      className="text-xs font-semibold bg-muted/40 border-border/80"
                    >
                      {client.taxCondition}
                    </Badge>
                  )}
                </div>

                {!isPF && client.businessName && client.businessName !== name && (
                  <p className="text-sm text-muted-foreground font-medium">
                    Razón Social:{" "}
                    <span className="text-foreground">{capitalize(client.businessName)}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground pt-0.5">
                  <div className="flex gap-1.5 items-center">
                    <FileText className="h-3.5 w-3.5 text-muted-foreground/70" />
                    <span>RUC / Doc:</span>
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
                  {isPF && client.birthDate && (
                    <div className="flex gap-1.5 items-center">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                      <span>Nacimiento:</span>
                      <span className="font-medium text-foreground">
                        {formatDate(client.birthDate)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Acciones */}
            <div className="flex items-center gap-2.5 shrink-0 self-start lg:self-center">
              <Link href={`/clientes/${client.id}/edit`}>
                <Button size="sm" className="font-semibold gap-1.5 text-xs h-9 shadow-xs">
                  <Pencil className="h-4 w-4" />
                  Editar Cliente
                </Button>
              </Link>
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

          {/* Separador */}
          <Separator className="bg-border/60" />

          {/* Domicilio Fiscal */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Domicilio Fiscal Registrado
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm bg-muted/20 border border-border/40 rounded-xl p-4">
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Departamento / Estado</p>
                <p className="font-semibold text-foreground text-xs sm:text-sm">
                  {client.fiscalAddress?.state || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Distrito / Ciudad</p>
                <p className="font-semibold text-foreground text-xs sm:text-sm">
                  {client.fiscalAddress?.city || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Barrio</p>
                <p className="font-semibold text-foreground text-xs sm:text-sm">
                  {client.fiscalAddress?.district || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Calle y Número</p>
                <p className="font-semibold text-foreground text-xs sm:text-sm">
                  {client.fiscalAddress?.addressLine1 || "-"}
                </p>
              </div>
            </div>

            {client.fiscalAddress?.displayName && (
              <p className="text-xs text-muted-foreground px-1">
                <span className="font-semibold text-foreground/80">Dirección Completa:</span>{" "}
                {client.fiscalAddress.displayName}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* CARD 2: Representantes Legales (Full width) */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6">
          <RepresentativeList clientId={client.id} />
        </CardContent>
      </Card>

      {/* CARD 3: Sedes y Establecimientos (Full width) */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6">
          <EstablishmentList clientId={client.id} />
        </CardContent>
      </Card>
    </div>
  );
}
