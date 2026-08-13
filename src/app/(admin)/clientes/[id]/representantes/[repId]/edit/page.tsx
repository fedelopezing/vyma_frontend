import { Metadata } from "next";
import { notFound } from "next/navigation";
import { RepresentativeForm } from "../../../../_components/RepresentativeForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { getRepresentativeById } from "../../../../_actions/get-representative";
import type { RepresentativeFormData } from "../../../../_types";

export const metadata: Metadata = {
  title: "Editar Representante | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string; repId: string }>;
}

export default async function EditarRepresentantePage({ params }: PageProps) {
  const { id, repId } = await params;

  const rep = await getRepresentativeById(id, repId);
  if (!rep) {
    notFound();
  }

  const initialData: RepresentativeFormData & { id: string } = {
    firstName: rep.firstName,
    lastName: rep.lastName,
    documentType: rep.documentType,
    documentNumber: rep.documentNumber,
    nationality: rep.nationality || undefined,
    gender: rep.gender || undefined,
    maritalStatus: rep.maritalStatus || undefined,
    role: rep.role,
    profession: rep.profession || undefined,
    professionalRegistrationNumber: rep.professionalRegistrationNumber || undefined,
    roleStartDate: rep.roleStartDate ? rep.roleStartDate.split("T")[0] : undefined,
    roleEndDate: rep.roleEndDate ? rep.roleEndDate.split("T")[0] : undefined,
    sharesCount: rep.sharesCount ?? undefined,
    shareValue: rep.shareValue ?? undefined,
    totalSharesValue: rep.totalSharesValue ?? undefined,
    id: rep.id,
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: "Cliente", url: `/clientes/${id}` },
          { title: "Representantes" },
          { title: "Editar" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Representante</h1>
        <p className="text-muted-foreground mt-2">
          Actualiza los datos de {rep.firstName} {rep.lastName}.
        </p>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
        <RepresentativeForm clientId={id} initialData={initialData} />
      </div>
    </div>
  );
}
