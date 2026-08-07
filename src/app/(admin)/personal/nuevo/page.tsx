import type { Metadata } from "next";
import { StaffForm } from "../_components/StaffForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

export const metadata: Metadata = {
  title: "Nuevo Colaborador | Personal | Vyma Admin",
};

export default function NewStaffPage() {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <BreadcrumbSetter
        items={[
          { title: "Personal", url: "/personal" },
          { title: "Gestión de Personal", url: "/personal" },
          { title: "Nuevo Colaborador" },
        ]}
      />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Nuevo Colaborador</h1>
      </div>

      <div className="bg-card border rounded-lg p-6">
        <StaffForm />
      </div>
    </div>
  );
}
