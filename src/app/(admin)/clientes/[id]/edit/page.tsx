import { notFound } from "next/navigation";
import { ClientForm } from "../../_components/ClientForm";
import { getClientById } from "../../_actions/get-client";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { ClientType } from "@/@core";
import type { ClientFormData } from "../../_types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const client = await getClientById(id);

  if (!client) {
    return { title: "Cliente no encontrado | Vyma Admin" };
  }

  const name =
    client.clientType === ClientType.PERSONA_FISICA
      ? `${client.firstName} ${client.lastName}`
      : client.fantasyName || client.businessName;

  return { title: `Editar ${name} | Clientes | Vyma Admin` };
}

export default async function EditarClientePage({ params }: PageProps) {
  const { id } = await params;
  const client = await getClientById(id);

  if (!client) {
    notFound();
  }

  const name =
    client.clientType === ClientType.PERSONA_FISICA
      ? `${client.firstName} ${client.lastName}`
      : client.fantasyName || client.businessName;

  const initialData: ClientFormData & { id: string } = {
    clientType: client.clientType,
    ruc: client.ruc,
    businessName: client.businessName || "",
    fantasyName: client.fantasyName || undefined,
    taxCondition: client.taxCondition,
    businessForm: client.businessForm || undefined,
    firstName: client.firstName || undefined,
    lastName: client.lastName || undefined,
    birthDate: client.birthDate ? client.birthDate.split("T")[0] : undefined,
    emailPrimary: client.emailPrimary || undefined,
    emailSecondary: client.emailSecondary || undefined,
    phone: client.phone || undefined,
    fiscalDepartment: client.fiscalDepartment || undefined,
    fiscalDistrict: client.fiscalDistrict || undefined,
    fiscalLocality: client.fiscalLocality || undefined,
    fiscalNeighborhood: client.fiscalNeighborhood || undefined,
    fiscalAddress: client.fiscalAddress || undefined,
    id: client.id,
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: name, url: `/clientes/${client.id}` },
          { title: "Editar" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Cliente</h1>
        <p className="text-muted-foreground mt-2">
          Actualiza los datos fiscales y de contacto de {name}.
        </p>
      </div>

      <ClientForm initialData={initialData} />
    </div>
  );
}
