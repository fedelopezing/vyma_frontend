import type { Metadata } from "next";
import { Suspense } from "react";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { ServicesTable } from "./_components/ServicesTable";
import { getServices } from "./_actions/get-services";

export const metadata: Metadata = {
  title: "Servicios | Vyma Admin",
  description: "Catálogo maestro de servicios, duraciones y tarifas base del Tenant.",
};

export default async function ServicesPage() {
  const initialServices = await getServices();

  return (
    <div className="space-y-6">
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Servicios", url: "/configuraciones/servicios" },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Catálogo de Servicios
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Gestiona los tipos de servicio, duraciones estándar y precios base sugeridos para contratos
          y agendamientos.
        </p>
      </div>

      <Suspense fallback={<TableSkeleton />}>
        <ServicesTable initialServices={initialServices} />
      </Suspense>
    </div>
  );
}
