import { Metadata } from "next";
import { PositionForm } from "../_components/PositionForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

export const metadata: Metadata = {
  title: "Nuevo Cargo | Vyma Admin",
  description: "Registrar un nuevo cargo o puesto laboral en la organización.",
};

export default function NuevoPuestoPage() {
  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Puestos / Cargos", url: "/configuraciones/puestos" },
          { title: "Nuevo Cargo" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Crear Puesto / Cargo</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Ingresa la denominación para incorporar un nuevo puesto laboral al catálogo de la empresa.
        </p>
      </div>

      <PositionForm />
    </div>
  );
}
