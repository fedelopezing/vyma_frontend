import type { Metadata } from "next";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { ServicesView } from "./_components/ServicesView";

export const metadata: Metadata = {
  title: "Servicios",
};

export default function ServicesPage() {
  return (
    <>
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Servicios", url: "/admin/configuraciones/servicios" },
        ]}
      />
      <ServicesView />
    </>
  );
}
