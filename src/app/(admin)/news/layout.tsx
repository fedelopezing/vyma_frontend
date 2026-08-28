import { Metadata } from "next";
import { ModuleBreadcrumb } from "@/components/ui/module-breadcrumb";

export const metadata: Metadata = {
  title: "Noticias y Publicaciones | Admin",
  description: "Gestión de noticias y comunicados de la plataforma",
};

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-full">
      <ModuleBreadcrumb />
      <div className="flex-1 p-8 space-y-6">{children}</div>
    </div>
  );
}
