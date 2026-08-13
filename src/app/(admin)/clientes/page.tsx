import type { Metadata } from "next";
import { Suspense } from "react";
import { ClientTable } from "./_components/ClientTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

export const metadata: Metadata = {
  title: "Clientes y Empresas | Vyma Admin",
  description: "Gestión centralizada de clientes (B2B) y personas físicas",
};

export default function ClientesPage() {
  return (
    <div className="space-y-6 p-6">
      <BreadcrumbSetter
        items={[{ title: "Clientes", url: "/clientes" }, { title: "Gestión de Clientes" }]}
      />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Gestión de Clientes</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Administra el directorio de empresas, sedes, representantes y contratos.
          </p>
        </div>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <ClientTable />
      </Suspense>
    </div>
  );
}
