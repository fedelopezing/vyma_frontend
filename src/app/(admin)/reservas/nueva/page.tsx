import type { Metadata } from "next";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { CreateReservationWizard } from "../_components/CreateReservationWizard";

export const metadata: Metadata = {
  title: "Nueva Reserva | Vyma Admin",
  description: "Panel unificado para la creación y programación de reservas operativas.",
};

export default function NuevaReservaPage() {
  return (
    <div className="space-y-6">
      <BreadcrumbSetter
        items={[
          { title: "Reservas", url: "/reservas" },
          { title: "Nueva Reserva", url: "/reservas/nueva" },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Crear Nueva Reserva
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configura el servicio, asigna el cliente y verifica la disponibilidad de colaboradores en tiempo real.
        </p>
      </div>

      <CreateReservationWizard />
    </div>
  );
}
