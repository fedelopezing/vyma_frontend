import { Metadata } from "next";
import { ServiceForm } from "../_components/ServiceForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

export const metadata: Metadata = {
  title: "Nuevo Servicio | Vyma Admin",
  description: "Registrar un nuevo servicio en el catálogo del Tenant.",
};

export default function NuevoServicioPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Servicios", url: "/configuraciones/servicios" },
          { title: "Nuevo Servicio" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Crear Servicio</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Completa los datos técnicos y comerciales para incorporar un nuevo servicio al catálogo
          operativo.
        </p>
      </div>

      <ServiceForm />
    </div>
  );
}
