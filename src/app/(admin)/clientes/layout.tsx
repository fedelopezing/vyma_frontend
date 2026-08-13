import { ReactNode } from "react";
import { ModuleBreadcrumb } from "@/components/ui/module-breadcrumb";

export default function ClientesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-full">
      {/* Breadcrumb dinámico unificado */}
      <ModuleBreadcrumb />

      {/* Contenido principal */}
      <div className="flex-1">{children}</div>
    </div>
  );
}
