import { Metadata } from "next";
import { notFound } from "next/navigation";
import { EstablishmentForm } from "../../../../_components/EstablishmentForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { getEstablishmentById } from "../../../../_actions/get-establishment";
import type { EstablishmentFormData } from "../../../../_types";

export const metadata: Metadata = {
  title: "Editar Sede | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string; estId: string }>;
}

export default async function EditarSedePage({ params }: PageProps) {
  const { id, estId } = await params;

  const est = await getEstablishmentById(id, estId);
  if (!est) {
    notFound();
  }

  const initialData: EstablishmentFormData & { id: string } = {
    name: est.name,
    isHeadquarters: est.isHeadquarters,
    cadastralAccount: est.cadastralAccount || undefined,
    padronNumber: est.padronNumber || undefined,
    estateFincaNumber: est.estateFincaNumber || undefined,
    phone: est.phone || undefined,
    email: est.email || undefined,
    address: est.address || undefined,
    locationReference: est.locationReference || undefined,
    latitude: est.latitude ?? undefined,
    longitude: est.longitude ?? undefined,
    geofenceRadiusMeters: est.geofenceRadiusMeters ?? 50,
    id: est.id,
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: "Cliente", url: `/clientes/${id}` },
          { title: "Sedes", url: `/clientes/${id}/establecimientos/${estId}` },
          { title: "Editar" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Sede</h1>
        <p className="text-muted-foreground mt-2">Actualiza la información de {est.name}.</p>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
        <EstablishmentForm clientId={id} initialData={initialData} />
      </div>
    </div>
  );
}
