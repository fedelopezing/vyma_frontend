import { Metadata } from "next";
import { RepresentativeForm } from "../../../_components/RepresentativeForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

export const metadata: Metadata = {
  title: "Nuevo Representante | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function NuevoRepresentantePage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: "Cliente", url: `/clientes/${id}` },
          { title: "Representantes" },
          { title: "Nuevo" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agregar Representante</h1>
        <p className="text-muted-foreground mt-2">
          Registra un nuevo representante legal o contacto clave para este cliente.
        </p>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
        <RepresentativeForm clientId={id} />
      </div>
    </div>
  );
}
