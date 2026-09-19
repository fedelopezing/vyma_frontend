import type { Metadata } from "next";
import { Suspense } from "react";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { PositionsTable } from "./_components/PositionsTable";
import { getPositions } from "./_actions/get-positions";

export const metadata: Metadata = {
  title: "Puestos y Cargos | Vyma Admin",
  description: "Catálogo maestro de puestos y cargos laborales del Tenant.",
};

export default async function PositionsPage() {
  const initialPositions = await getPositions();

  return (
    <div className="space-y-6">
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Puestos / Cargos", url: "/configuraciones/puestos" },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Puestos y Cargos Laborales
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Gestiona el catálogo de puestos y cargos de tu empresa para organizar al personal y
          asignar roles operativos con precisión.
        </p>
      </div>

      <Suspense fallback={<TableSkeleton />}>
        <PositionsTable initialPositions={initialPositions} />
      </Suspense>
    </div>
  );
}
