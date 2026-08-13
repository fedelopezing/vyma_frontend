import { Metadata } from "next";
import { EstablishmentForm } from "../../../_components/EstablishmentForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

export const metadata: Metadata = {
  title: "Nueva Sede | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function NuevaSedePage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: "Cliente", url: `/clientes/${id}` },
          { title: "Sedes" },
          { title: "Nueva" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agregar Establecimiento</h1>
        <p className="text-muted-foreground mt-2">
          Registra una nueva sede operativa para este cliente.
        </p>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
        <EstablishmentForm clientId={id} />
      </div>
    </div>
  );
}
