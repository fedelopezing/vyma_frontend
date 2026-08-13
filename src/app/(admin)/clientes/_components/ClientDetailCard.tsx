"use client";

import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Pencil, Building2, Users, MapPin, FileText, Mail, Phone, Trash2 } from "lucide-react";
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
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Columna Izquierda: Perfil Básico (1/3) */}
      <div className="md:col-span-1 space-y-6">
        <div className="bg-card border border-border/60 rounded-xl p-6 flex flex-col items-center text-center space-y-4 shadow-2xs">
          <Avatar className="h-24 w-24 ring-2 ring-primary/20 bg-primary/10">
            <AvatarFallback className="text-2xl bg-primary/10 text-primary font-bold">
              {getInitials(name)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-foreground">{name}</h2>
            {!isPF && client.businessName !== name && (
              <p className="text-sm text-muted-foreground font-medium">{client.businessName}</p>
            )}
          </div>
          <ClientTypeBadge type={client.clientType} />

          <div className="w-full pt-4 space-y-2.5 border-t border-border/50 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-muted-foreground/70" />
                RUC:
              </span>
              <span className="font-semibold font-mono text-foreground">{client.ruc}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-muted-foreground/70" />
                Email:
              </span>
              <span className="font-medium text-foreground truncate max-w-[160px]">
                {client.emailPrimary || "-"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-muted-foreground/70" />
                Teléfono:
              </span>
              <span className="font-medium text-foreground">{client.phone || "-"}</span>
            </div>
          </div>

          <div className="w-full flex flex-col gap-2.5 pt-4 border-t border-border/50">
            {/* Acción Principal */}
            <Link href={`/clientes/${client.id}/edit`} className="w-full">
              <Button className="w-full justify-center font-semibold gap-2 shadow-2xs transition-all duration-200 hover:shadow-xs">
                <Pencil className="h-4 w-4" />
                Editar Cliente
              </Button>
            </Link>

            {/* Acción Secundaria */}
            <DeleteClientDialog
              clientId={client.id}
              clientName={name}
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

      {/* Columna Derecha: Detalles en Tabs (2/3) */}
      <div className="md:col-span-2">
        <Tabs defaultValue="fiscal" className="w-full">
          <TabsList className="w-full justify-start border-b border-border/50 rounded-none h-12 bg-transparent p-0 gap-1">
            <TabsTrigger
              value="fiscal"
              className="gap-2 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none h-full px-5 font-medium text-xs transition-colors"
            >
              <Building2 className="h-3.5 w-3.5" />
              Datos Fiscales
            </TabsTrigger>
            <TabsTrigger
              value="representantes"
              className="gap-2 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none h-full px-5 font-medium text-xs transition-colors"
            >
              <Users className="h-3.5 w-3.5" />
              Representantes
            </TabsTrigger>
            <TabsTrigger
              value="establecimientos"
              className="gap-2 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none h-full px-5 font-medium text-xs transition-colors"
            >
              <MapPin className="h-3.5 w-3.5" />
              Establecimientos
            </TabsTrigger>
          </TabsList>

          <div className="bg-card border rounded-lg p-6 mt-4">
            <TabsContent value="fiscal" className="mt-0 space-y-4">
              <h3 className="text-lg font-semibold mb-4">Información Legal y Domicilio</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Condición IVA</p>
                  <p className="font-medium">{client.taxCondition}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Forma Societaria</p>
                  <p className="font-medium">{client.businessForm || "-"}</p>
                </div>
                {isPF && (
                  <div>
                    <p className="text-sm text-muted-foreground">Fecha de Nacimiento</p>
                    <p className="font-medium">{formatDate(client.birthDate)}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">Departamento</p>
                  <p className="font-medium">{client.fiscalDepartment || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Distrito / Ciudad</p>
                  <p className="font-medium">{client.fiscalDistrict || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Barrio</p>
                  <p className="font-medium">{client.fiscalNeighborhood || "-"}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Dirección Exacta</p>
                  <p className="font-medium">{client.fiscalAddress || "-"}</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="representantes" className="mt-0">
              <RepresentativeList clientId={client.id} />
            </TabsContent>

            <TabsContent value="establecimientos" className="mt-0">
              <EstablishmentList clientId={client.id} />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
