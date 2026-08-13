import { Metadata } from "next";
import { ClientForm } from "../_components/ClientForm";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

export const metadata: Metadata = {
  title: "Nuevo Cliente | Clientes | Vyma Admin",
};

export default function NuevoClientePage() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <BreadcrumbSetter
        items={[{ title: "Clientes", url: "/clientes" }, { title: "Nuevo Cliente" }]}
      />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Crear Cliente</h1>
        <p className="text-muted-foreground mt-2">
          Completa los datos fiscales y de contacto para registrar un nuevo cliente o empresa en el
          sistema.
        </p>
      </div>

      <ClientForm />
    </div>
  );
}
