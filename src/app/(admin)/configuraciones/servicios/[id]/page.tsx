import { notFound } from "next/navigation";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { ServiceDetailCard } from "../_components/ServiceDetailCard";
import { getServiceById } from "../_actions/get-service";
import { getServiceDetailMetadata } from "../_metadata/get-service-metadata";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return getServiceDetailMetadata(id);
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { id } = await params;
  const service = await getServiceById(id);

  if (!service) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Servicios", url: "/configuraciones/servicios" },
          { title: service.name },
        ]}
      />

      <ServiceDetailCard service={service} />
    </div>
  );
}
