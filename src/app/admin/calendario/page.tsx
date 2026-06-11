import type { Metadata } from "next";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { DashboardView } from "./_components/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <>
      <BreadcrumbSetter
        items={[
          { title: "Dashboard", url: "/admin/calendario" },
          { title: "Estadísticas" },
        ]}
      />
      <DashboardView />
    </>
  );
}
