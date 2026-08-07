import type { Metadata } from "next";
import { Suspense } from "react";
import { StaffTable } from "./_components/StaffTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";

export const metadata: Metadata = {
  title: "Colaboradores | Vyma Admin",
  description: "Gestión del legajo digital de colaboradores",
};

export default function PersonalPage() {
  return (
    <div className="space-y-6 p-6">
      <BreadcrumbSetter
        items={[{ title: "Personal", url: "/personal" }, { title: "Gestión de Personal" }]}
      />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Colaboradores</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestión del legajo digital de colaboradores
          </p>
        </div>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <StaffTable />
      </Suspense>
    </div>
  );
}
