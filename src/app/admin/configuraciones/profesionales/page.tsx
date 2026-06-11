import type { Metadata } from "next";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { ProfessionalsView } from "./_components/ProfessionalsView";

export const metadata: Metadata = {
  title: "Profesionales",
};

export default function ProfessionalsPage() {
  return (
    <>
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Profesionales", url: "/admin/configuraciones/profesionales" },
        ]}
      />
      <ProfessionalsView />
    </>
  );
}
