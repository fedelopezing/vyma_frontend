import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getEstablishmentById } from "../../../_actions/get-establishment";
import { getClientById } from "../../../_actions/get-client";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { ContractList } from "../../../_components/ContractList";
import { StaffAssignmentList } from "../../../_components/StaffAssignmentList";
import { EstablishmentMapPreview } from "../../../_components/EstablishmentMapPreview";
import { EstablishmentTypeBadge } from "../../../_components/EstablishmentTypeBadge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  MapPin,
  Pencil,
  ArrowUpRight,
  Phone,
  Mail,
  Radar,
  FileText,
  Building2,
} from "lucide-react";
import { ClientType } from "@/@core";
import { getInitials } from "@/lib";

export const metadata: Metadata = {
  title: "Detalle de Sede | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string; estId: string }>;
}

export default async function DetalleSedePage({ params }: PageProps) {
  const { id, estId } = await params;

  const [client, est] = await Promise.all([getClientById(id), getEstablishmentById(id, estId)]);

  if (!client || !est) {
    notFound();
  }

  const clientName =
    client.clientType === ClientType.PERSONA_FISICA
      ? `${client.firstName} ${client.lastName}`
      : client.fantasyName || client.businessName;

  const addressText =
    est.address?.displayName ||
    [est.address?.addressLine1, est.address?.city, est.address?.state].filter(Boolean).join(", ") ||
    "Dirección no especificada";

  const rawLat = est.address?.latitude ?? est.latitude;
  const rawLon = est.address?.longitude ?? est.longitude;
  const coordsText = rawLat != null && rawLon != null ? `${rawLat}, ${rawLon}` : "-";

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 p-6">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: clientName, url: `/clientes/${id}` },
          { title: "Sedes" },
          { title: est.name },
        ]}
      />

      {/* CARD 1: Ficha Principal de la Sede (Identidad + Contacto + Ubicación y Mapa) */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6 space-y-6">
          {/* Cabecera de identidad y acciones */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4 min-w-0 flex-1">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                {est.isHeadquarters ? (
                  <Building2 className="h-7 w-7" />
                ) : (
                  <MapPin className="h-7 w-7" />
                )}
              </div>

              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex items-center flex-wrap gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground break-words min-w-0">
                    {est.name}
                  </h1>
                  <EstablishmentTypeBadge isHeadquarters={est.isHeadquarters} />
                </div>

                {/* Enlace al cliente propietario */}
                <div>
                  <Link
                    href={`/clientes/${id}`}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors group"
                  >
                    <Avatar className="h-5 w-5 border border-border/60">
                      <AvatarFallback className="bg-primary/10 text-primary text-[9px] font-semibold">
                        {getInitials(clientName)}
                      </AvatarFallback>
                    </Avatar>
                    <span>
                      Cliente:{" "}
                      <strong className="text-foreground group-hover:text-primary transition-colors">
                        {clientName}
                      </strong>
                    </span>
                    {client.ruc && (
                      <span className="font-mono text-muted-foreground">({client.ruc})</span>
                    )}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </Link>
                </div>

                {/* Chips de metadatos y contacto */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground pt-0.5">
                  <div className="flex gap-1.5 items-center">
                    <Phone className="h-3.5 w-3.5 text-muted-foreground/70" />
                    <span>Teléfono:</span>
                    <span className="font-medium text-foreground">{est.phone || "-"}</span>
                  </div>
                  <div className="flex gap-1.5 items-center min-w-0">
                    <Mail className="h-3.5 w-3.5 text-muted-foreground/70" />
                    <span>Email:</span>
                    <span className="font-medium text-foreground break-all">
                      {est.email || "-"}
                    </span>
                  </div>
                  {est.cadastralAccount && (
                    <div className="flex gap-1.5 items-center">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground/70" />
                      <span>Cta. Catastral:</span>
                      <span className="font-semibold font-mono text-foreground">
                        {est.cadastralAccount}
                      </span>
                    </div>
                  )}
                  {est.padronNumber && (
                    <div className="flex gap-1.5 items-center">
                      <span>Padrón:</span>
                      <span className="font-semibold font-mono text-foreground">
                        {est.padronNumber}
                      </span>
                    </div>
                  )}
                  {est.estateFincaNumber && (
                    <div className="flex gap-1.5 items-center">
                      <span>Finca:</span>
                      <span className="font-semibold font-mono text-foreground">
                        {est.estateFincaNumber}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Acción Primaria */}
            <div className="flex items-center gap-2.5 shrink-0 self-start lg:self-center">
              <Link href={`/clientes/${id}/establecimientos/${estId}/edit`}>
                <Button size="sm" className="font-semibold gap-1.5 text-xs h-9 shadow-xs">
                  <Pencil className="h-4 w-4" />
                  Editar Sede
                </Button>
              </Link>
            </div>
          </div>

          {/* Separador */}
          <Separator className="bg-border/60" />

          {/* Sección Inferior: Ubicación y Mapa Geocerca */}
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Ubicación Geográfica y Geocerca
                </h2>
              </div>
              {est.geofenceRadiusMeters && est.geofenceRadiusMeters > 0 && (
                <Badge
                  variant="outline"
                  className="text-xs font-semibold gap-1.5 bg-primary/5 text-primary border-primary/20"
                >
                  <Radar className="h-3 w-3" />
                  Radio de Geocerca: {est.geofenceRadiusMeters}m
                </Badge>
              )}
            </div>

            {/* Grid con datos de dirección */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm bg-muted/20 border border-border/40 rounded-xl p-4">
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Dirección Registrada</p>
                <p className="font-semibold text-foreground text-xs sm:text-sm">{addressText}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Referencia de Acceso</p>
                <p className="font-medium text-foreground text-xs sm:text-sm">
                  {est.locationReference || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Coordenadas (Lat / Lon)</p>
                <p className="font-semibold font-mono text-foreground text-xs sm:text-sm">
                  {coordsText}
                </p>
              </div>
            </div>

            {/* Mapa Preview */}
            <div className="rounded-xl overflow-hidden border border-border/60 shadow-xs">
              <EstablishmentMapPreview
                address={est.address}
                latitude={est.latitude}
                longitude={est.longitude}
                geofenceRadiusMeters={est.geofenceRadiusMeters}
                heightClass="h-[220px] w-full"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CARD 2: Contratos B2B (Full width) */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6">
          <ContractList clientId={id} establishmentId={estId} />
        </CardContent>
      </Card>

      {/* CARD 3: Personal Asignado (Full width) */}
      <Card className="border-border/60 shadow-xs">
        <CardContent className="p-6">
          <StaffAssignmentList clientId={id} establishmentId={estId} />
        </CardContent>
      </Card>
    </div>
  );
}
