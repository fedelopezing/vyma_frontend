import { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContractForm } from "../../../../../../_components/ContractForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { getContractById } from "../../../../../../_actions/get-contract";
import { getEstablishmentById } from "../../../../../../_actions/get-establishment";
import type { ClientContractFormData } from "../../../../../../_types";

export const metadata: Metadata = {
  title: "Editar Contrato | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string; estId: string; contractId: string }>;
}

export default async function EditarContratoPage({ params }: PageProps) {
  const { id, estId, contractId } = await params;

  const [est, contract] = await Promise.all([
    getEstablishmentById(id, estId),
    getContractById(id, estId, contractId),
  ]);

  if (!est || !contract) {
    notFound();
  }

  const initialData: ClientContractFormData & {
    id: string;
    fileUrl?: string;
    fileName?: string;
  } = {
    contractType: contract.contractType,
    status: contract.status,
    monthlyAmount: contract.monthlyAmount,
    currency: contract.currency || "PYG",
    hoursBundleTotal: contract.hoursBundleTotal ?? undefined,
    hourlyRate: contract.hourlyRate ?? undefined,
    startDate: contract.startDate.split("T")[0],
    endDate: contract.endDate ? contract.endDate.split("T")[0] : undefined,
    notes: contract.notes || undefined,
    serviceId: contract.serviceId ? Number(contract.serviceId) : undefined,
    fileUrl: contract.fileUrl || undefined,
    fileName: contract.fileName || undefined,
    id: contract.id,
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: "Cliente", url: `/clientes/${id}` },
          { title: "Sedes", url: `/clientes/${id}/establecimientos/${estId}` },
          { title: "Contratos" },
          { title: "Editar" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Contrato</h1>
        <p className="text-muted-foreground mt-2">
          Actualiza las condiciones comerciales para <strong>{est.name}</strong>.
        </p>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
        <ContractForm clientId={id} establishmentId={estId} initialData={initialData} />
      </div>
    </div>
  );
}
