import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AllEstablishmentsTable } from "../_components/AllEstablishmentsTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { Button } from "@/components/ui/button";
import { Building2, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Establecimientos y Sedes | Vyma Admin",
  description: "Directorio global de establecimientos, plantas y sedes operativas de los clientes",
};

export default function EstablecimientosGlobalPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: "Establecimientos" },
        ]}
      />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Establecimientos y Sedes
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Directorio general y supervisión perimetral de todas las sedes operativas de clientes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/clientes">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-9">
              <Users className="h-3.5 w-3.5 text-muted-foreground" />
              Ver Clientes
            </Button>
          </Link>
        </div>
      </div>

      <Suspense fallback={<TableSkeleton />}>
        <AllEstablishmentsTable />
      </Suspense>
    </div>
  );
}
