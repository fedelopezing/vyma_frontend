import { ReactNode } from "react";
import { ModuleBreadcrumb } from "@/components/ui/module-breadcrumb";

export default function ServiciosLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-full">
      <ModuleBreadcrumb />
      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
