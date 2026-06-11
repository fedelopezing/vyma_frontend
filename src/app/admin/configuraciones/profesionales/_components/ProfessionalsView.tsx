"use client";

import { Button } from "@/components/ui/button";
import { ListFilter } from "lucide-react";
import { DataTable } from "@/components/ui/datatable";
import { columns } from "@/@core/config/payments/columns"; // Note: this might need updating later since it says payments
import { useProfessionals } from "@/hooks/professionals";
import InputSearch from "@/components/ui/input-search";
import StateWrapper from "@/components/admin/config/service/service-wrapper"; // Reusing state wrapper for now
import BtnAdd from "@/components/ui/btn-add";
import { useState } from "react";

export function ProfessionalsView() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data, isLoading, isError } = useProfessionals(searchTerm);

  return (
    <StateWrapper isLoading={isLoading} isError={isError}>
      <div className="p-4 lg:px-8">
        <div className="flex justify-between mb-6">
          <h2 className="title">Gestión de Profesionales</h2>
          <BtnAdd text="Profesional" />
        </div>
        <div className="rounded-xl bg-muted/50 p-8">
          <div className="flex mb-4">
            <InputSearch onSearch={setSearchTerm} value={searchTerm} />
            <Button variant="secondary" className="ml-3">
              <ListFilter /> Filtro
            </Button>
          </div>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <DataTable columns={columns as any} data={data ?? []} />
        </div>
      </div>
    </StateWrapper>
  );
}
