"use client";

import { useContracts } from "../_hooks/use-contracts";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Edit } from "lucide-react";
import Link from "next/link";
import { DeleteContractDialog } from "./DeleteContractDialog";
import { ContractStatusBadge } from "./ContractStatusBadge";
import { formatCurrency, formatDate } from "@/lib";

export function ContractList({
  clientId,
  establishmentId,
}: {
  clientId: string;
  establishmentId: string;
}) {
  const { data: contracts, isLoading } = useContracts(clientId, establishmentId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-24 w-full rounded-md" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Contratos B2B</h3>
          <p className="text-sm text-muted-foreground">
            Acuerdos comerciales vigentes en esta sede.
          </p>
        </div>
        <Link href={`/clientes/${clientId}/establecimientos/${establishmentId}/contratos/nuevo`}>
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Nuevo Contrato
          </Button>
        </Link>
      </div>

      {!contracts || contracts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-center border rounded-lg bg-muted/20 border-dashed">
          <FileText className="h-10 w-10 text-muted-foreground/50 mb-3" />
          <h4 className="text-sm font-medium mb-1">Sin contratos</h4>
          <p className="text-xs text-muted-foreground max-w-[250px]">
            No hay contratos asociados a este establecimiento.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contracts.map((contract) => (
            <div
              key={contract.id}
              className="border border-border/50 rounded-lg p-5 bg-card shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-start justify-between mb-4 border-b border-border/40 pb-4">
                <div>
                  <h4 className="font-semibold text-base mb-1">
                    {contract.contractType.replace("_", " ")}
                  </h4>
                  <p className="text-sm font-medium text-muted-foreground">
                    {formatCurrency(contract.monthlyAmount, contract.currency)} / mes
                  </p>
                </div>
                <ContractStatusBadge status={contract.status} />
              </div>

              <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs mb-4">
                <div>
                  <span className="text-muted-foreground block mb-0.5">Inicio</span>
                  <span className="font-medium">{formatDate(contract.startDate)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-0.5">Fin</span>
                  <span className="font-medium">
                    {contract.endDate ? formatDate(contract.endDate) : "Indefinido"}
                  </span>
                </div>
                {contract.hoursBundleTotal && (
                  <div>
                    <span className="text-muted-foreground block mb-0.5">Bolsa Horas</span>
                    <span className="font-medium">{contract.hoursBundleTotal}h</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-1 pt-3 border-t border-border/30">
                <Link
                  href={`/clientes/${clientId}/establecimientos/${establishmentId}/contratos/${contract.id}/edit`}
                >
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                    <Edit className="h-4 w-4" />
                  </Button>
                </Link>
                <DeleteContractDialog
                  clientId={clientId}
                  establishmentId={establishmentId}
                  contractId={contract.id}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
