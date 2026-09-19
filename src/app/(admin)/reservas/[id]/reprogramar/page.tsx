import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { getReservation } from "../../_actions/get-reservation";
import { RescheduleForm } from "../../_components/RescheduleForm";

interface ReprogramarPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ReprogramarPageProps): Promise<Metadata> {
  const { id } = await params;
  const reservation = await getReservation(id);

  if (!reservation) {
    return { title: "Reserva no encontrada | Vyma Admin" };
  }

  return {
    title: `Reprogramar ${reservation.publicRef} | Vyma Admin`,
    description: `Reprogramación de fecha y hora para la reserva ${reservation.publicRef}`,
  };
}

export default async function ReprogramarPage({ params }: ReprogramarPageProps) {
  const { id } = await params;
  const reservation = await getReservation(id);

  if (!reservation) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <BreadcrumbSetter
        items={[
          { title: "Reservas", url: "/reservas" },
          { title: reservation.publicRef, url: `/reservas/${reservation.id}` },
          { title: "Reprogramar", url: `/reservas/${reservation.id}/reprogramar` },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Reprogramar Horario de Reserva
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Actualiza la fecha y hora asignadas validando la disponibilidad de la cuadrilla y evitando
          solapamientos.
        </p>
      </div>

      <RescheduleForm reservation={reservation} />
    </div>
  );
}
