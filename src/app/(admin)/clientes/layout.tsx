import { ReactNode } from "react";
import { ModuleBreadcrumb } from "@/components/ui/module-breadcrumb";

export default function ClientesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-full">
      {/* Breadcrumb dinámico unificado */}
      <ModuleBreadcrumb />

      {/* Contenido principal con padding responsivo consistente */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
