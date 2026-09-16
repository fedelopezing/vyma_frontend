import { notFound } from "next/navigation";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { ServiceForm } from "../../_components/ServiceForm";
import { getServiceById } from "../../_actions/get-service";
import { getEditServiceMetadata } from "../../_metadata/get-service-metadata";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return getEditServiceMetadata(id);
}

export default async function EditarServicioPage({ params }: PageProps) {
  const { id } = await params;
  const service = await getServiceById(id);

  if (!service) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Servicios", url: "/configuraciones/servicios" },
          { title: service.name },
          { title: "Editar" },
        ]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Editar Servicio</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Modifica los parámetros operativos, tiempos estándar, precios y visibilidad de{" "}
          <span className="font-semibold text-foreground">{service.name}</span>.
        </p>
      </div>

      <ServiceForm initialData={service} serviceId={id} />
    </div>
  );
}
