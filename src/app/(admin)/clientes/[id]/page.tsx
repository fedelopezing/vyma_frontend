import { notFound } from "next/navigation";
import { ClientDetailCard } from "../_components/ClientDetailCard";
import { getClientById } from "../_actions/get-client";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { ClientType } from "@/@core";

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

  return { title: `${name} | Clientes | Vyma Admin` };
}

export default async function ClientDetailPage({ params }: PageProps) {
  const { id } = await params;
  const client = await getClientById(id);

  if (!client) {
    notFound();
  }

  const name =
    client.clientType === ClientType.PERSONA_FISICA
      ? `${client.firstName} ${client.lastName}`
      : client.fantasyName || client.businessName;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 p-6">
      <BreadcrumbSetter items={[{ title: "Clientes", url: "/clientes" }, { title: name }]} />

      <ClientDetailCard client={client} />
    </div>
  );
}
