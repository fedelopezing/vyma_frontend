import { Metadata } from "next";
import { ContractForm } from "../../../../../_components/ContractForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { getEstablishmentById } from "../../../../../_actions/get-establishment";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Nuevo Contrato | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string; estId: string }>;
}

export default async function NuevoContratoPage({ params }: PageProps) {
  const { id, estId } = await params;

  const est = await getEstablishmentById(id, estId);
  if (!est) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: "Cliente", url: `/clientes/${id}` },
          { title: "Sedes", url: `/clientes/${id}/establecimientos/${estId}` },
          { title: "Contratos" },
          { title: "Nuevo" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nuevo Contrato</h1>
        <p className="text-muted-foreground mt-2">
          Crea un nuevo contrato para la sede <strong>{est.name}</strong>.
        </p>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
        <ContractForm clientId={id} establishmentId={estId} />
      </div>
    </div>
  );
}
