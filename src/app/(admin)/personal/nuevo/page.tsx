import type { Metadata } from "next";
import { StaffForm } from "../_components/StaffForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

export const metadata: Metadata = {
  title: "Nuevo Colaborador | Personal | Vyma Admin",
};

export default function NewStaffPage() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <BreadcrumbSetter
        items={[
          { title: "Personal", url: "/personal" },
          { title: "Gestión de Personal", url: "/personal" },
          { title: "Nuevo Colaborador" },
        ]}
      />
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Nuevo Colaborador</h1>
        <p className="text-muted-foreground mt-2">
          Completa los datos de identificación, información laboral y salarial para registrar un
          nuevo colaborador en la empresa.
        </p>
      </div>

      <StaffForm />
    </div>
  );
}
