import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { ReservationsTable } from "./_components/ReservationsTable";
import { getReservations } from "./_actions/get-reservations";

export const metadata: Metadata = {
  title: "Reservas | Vyma Admin",
  description: "Núcleo de agendamiento, asignación de personal y reservas operativas.",
};

export default async function ReservasPage() {
  const initialReservations = await getReservations();

  return (
    <div className="space-y-6">
      <BreadcrumbSetter
        items={[
          { title: "Reservas", url: "/reservas" },
        ]}
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Agendamiento y Reservas
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Gestiona la programación de servicios, asignación de cuadrillas de trabajo y auditoría de tarifas en tiempo real.
          </p>
        </div>

        <Link href="/reservas/nueva">
          <Button size="sm" className="gap-1.5 shadow-xs">
            <Plus className="h-4 w-4" />
            Nueva Reserva
          </Button>
        </Link>
      </div>

      <Suspense fallback={<TableSkeleton />}>
        <ReservationsTable initialData={initialReservations} />
      </Suspense>
    </div>
  );
}
