"use client";

import { Button } from "@/components/ui/button";
import { ListFilter } from "lucide-react";
import { ServiceTable } from "@/components/admin/config/service/service-table";
import { useServices } from "@/hooks/service";
import InputSearch from "@/components/ui/input-search";
import StateWrapper from "@/components/admin/config/service/service-wrapper";
import BtnAdd from "@/components/ui/btn-add";
import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";

export function ServicesView() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data, isLoading, isError } = useServices(searchTerm);

  return (
    <StateWrapper isLoading={isLoading} isError={isError}>
      <div className="p-4 lg:px-8 py-6">
        <PageHeader
          title="Gestión de Servicios"
          subtitle="Administra los diferentes tipos de servicios de limpieza, tarifas y parámetros de asignación."
          breadcrumbs={[
            { title: "Configuraciones" },
            { title: "Servicios", url: "/admin/configuraciones/servicios" },
          ]}
          action={<BtnAdd text="Servicio" />}
        />
        <div className="rounded-xl bg-muted/50 p-8">
          <div className="flex mb-4">
            <InputSearch onSearch={setSearchTerm} value={searchTerm} />
            <Button variant="secondary" className="ml-3">
              <ListFilter /> Filtro
            </Button>
          </div>
          <ServiceTable services={data ?? []} />
        </div>
      </div>
    </StateWrapper>
  );
}
