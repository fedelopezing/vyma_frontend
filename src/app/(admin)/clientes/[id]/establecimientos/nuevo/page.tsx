import { Metadata } from "next";
import { EstablishmentForm } from "../../../_components/EstablishmentForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { getClientById } from "../../../_actions/get-client";
import { ClientType } from "@/@core";
import { Building2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Nueva Sede | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function NuevaSedePage({ params }: PageProps) {
  const { id } = await params;
  const client = await getClientById(id);

  const clientName = client
    ? client.clientType === ClientType.PERSONA_FISICA
      ? `${client.firstName} ${client.lastName}`
      : client.fantasyName || client.businessName
    : "Cliente";

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: clientName, url: `/clientes/${id}` },
          { title: "Sedes" },
          { title: "Nueva" },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <Link href={`/clientes/${id}`}>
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
                Nueva Sede / Establecimiento
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-primary" />
                Registrando sede para:{" "}
                <span className="font-semibold text-foreground">{clientName}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <EstablishmentForm clientId={id} clientFiscalAddress={client?.fiscalAddress} />
      </div>
    </div>
  );
}
