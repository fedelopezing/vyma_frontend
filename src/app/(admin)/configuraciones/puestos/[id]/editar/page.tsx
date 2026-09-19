import { notFound } from "next/navigation";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { PositionForm } from "../../_components/PositionForm";
import { getPosition } from "../../_actions/get-position";

interface EditarPuestoPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: EditarPuestoPageProps) {
  const { id } = await params;
  const numId = Number(id);
  if (isNaN(numId)) {
    return { title: "Editar Cargo | Vyma Admin" };
  }
  const position = await getPosition(numId);
  return {
    title: position ? `Editar ${position.name} | Vyma Admin` : "Editar Cargo | Vyma Admin",
    description: "Modificar detalles y estado de un puesto de trabajo.",
  };
}

export default async function EditarPuestoPage({ params }: EditarPuestoPageProps) {
  const { id } = await params;
  const numId = Number(id);

  if (isNaN(numId)) {
    notFound();
  }

  const position = await getPosition(numId);

  if (!position) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Puestos / Cargos", url: "/configuraciones/puestos" },
          { title: position.name },
          { title: "Editar" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Editar Puesto / Cargo</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Modifica los datos operativos y el estado de activación de{" "}
          <span className="font-semibold text-foreground">{position.name}</span>.
        </p>
      </div>

      <PositionForm initialData={position} positionId={numId} />
    </div>
  );
}
