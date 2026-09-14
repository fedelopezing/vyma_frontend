import { Metadata } from "next";
import { notFound } from "next/navigation";
import { EstablishmentForm } from "../../../../_components/EstablishmentForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { getEstablishmentById } from "../../../../_actions/get-establishment";
import { getClientById } from "../../../../_actions/get-client";
import type { EstablishmentFormData } from "../../../../_types";
import { ClientType } from "@/@core";
import { Building2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Editar Sede | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string; estId: string }>;
}

export default async function EditarSedePage({ params }: PageProps) {
  const { id, estId } = await params;

  const [client, est] = await Promise.all([
    getClientById(id),
    getEstablishmentById(id, estId),
  ]);

  if (!est) {
    notFound();
  }

  const clientName = client
    ? client.clientType === ClientType.PERSONA_FISICA
      ? `${client.firstName} ${client.lastName}`
      : client.fantasyName || client.businessName
    : "Cliente";

  // Normalizar coordenadas numéricas (soportando number o string desde BD)
  const rawLat = est.address?.latitude ?? est.latitude;
  const rawLon = est.address?.longitude ?? est.longitude;
  const parsedLat =
    rawLat != null && !isNaN(Number(rawLat))
      ? Number(rawLat)
      : undefined;
  const parsedLon =
    rawLon != null && !isNaN(Number(rawLon))
      ? Number(rawLon)
      : undefined;

  const normalizedAddress = est.address
    ? {
        ...est.address,
        latitude: parsedLat ?? (est.address.latitude ? Number(est.address.latitude) : undefined),
        longitude: parsedLon ?? (est.address.longitude ? Number(est.address.longitude) : undefined),
      }
    : parsedLat !== undefined && parsedLon !== undefined
      ? {
          displayName: est.name,
          latitude: parsedLat,
          longitude: parsedLon,
        }
      : undefined;

  const initialData: EstablishmentFormData & { id: string } = {
    name: est.name,
    isHeadquarters: est.isHeadquarters,
    cadastralAccount: est.cadastralAccount || undefined,
    padronNumber: est.padronNumber || undefined,
    estateFincaNumber: est.estateFincaNumber || undefined,
    phone: est.phone || undefined,
    email: est.email || undefined,
    address: normalizedAddress,
    latitude: parsedLat,
    longitude: parsedLon,
    locationReference: est.locationReference || undefined,
    geofenceRadiusMeters: est.geofenceRadiusMeters ?? 50,
    id: est.id,
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: clientName, url: `/clientes/${id}` },
          { title: "Sedes", url: `/clientes/${id}/establecimientos/${estId}` },
          { title: "Editar" },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <Link href={`/clientes/${id}/establecimientos/${estId}`}>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Editar Sede: {est.name}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-primary" />
                Cliente: <span className="font-semibold text-foreground">{clientName}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <EstablishmentForm clientId={id} initialData={initialData} />
      </div>
    </div>
  );
}
