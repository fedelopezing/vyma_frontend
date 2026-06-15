"use client";

import { Button } from "@/components/ui/button";
import { ListFilter } from "lucide-react";
import { DataTable } from "@/components/ui/datatable";
import { columns } from "@/@core/config/professionals/columns";
import { useProfessionals } from "@/hooks/professionals";
import InputSearch from "@/components/ui/input-search";
import StateWrapper from "@/components/admin/config/service/service-wrapper"; // Reusing state wrapper for now
import BtnAdd from "@/components/ui/btn-add";
import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";

export function ProfessionalsView() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data, isLoading, isError } = useProfessionals(searchTerm);

  return (
    <StateWrapper isLoading={isLoading} isError={isError}>
      <div className="p-4 lg:px-8 py-6">
        <PageHeader
          title="Gestión de Profesionales"
          subtitle="Administra el personal especializado y sus roles de servicio en tus sucursales."
          breadcrumbs={[
            { title: "Configuraciones" },
            { title: "Profesionales", url: "/admin/configuraciones/profesionales" },
          ]}
          action={<BtnAdd text="Profesional" />}
        />
        <div className="rounded-xl bg-muted/50 p-8">
          <div className="flex mb-4">
            <InputSearch onSearch={setSearchTerm} value={searchTerm} />
            <Button variant="secondary" className="ml-3">
              <ListFilter /> Filtro
            </Button>
          </div>
          <DataTable columns={columns} data={data ?? []} />
        </div>
      </div>
    </StateWrapper>
  );
}
