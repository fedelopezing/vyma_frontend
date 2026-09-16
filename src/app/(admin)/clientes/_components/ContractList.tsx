"use client";

import { useContracts } from "../_hooks/use-contracts";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, FileText, Pencil, ExternalLink } from "lucide-react";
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
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48 rounded-md" />
          <Skeleton className="h-9 w-32 rounded-md" />
        </div>
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold tracking-tight text-foreground">Contratos B2B</h3>
            {contracts && contracts.length > 0 && (
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                {contracts.length}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Acuerdos comerciales vigentes en esta sede.
          </p>
        </div>
        <Link href={`/clientes/${clientId}/establecimientos/${establishmentId}/contratos/nuevo`}>
          <Button size="sm" className="gap-1.5 text-xs font-semibold shadow-xs">
            <Plus className="h-3.5 w-3.5" />
            Nuevo Contrato
          </Button>
        </Link>
      </div>

      {!contracts || contracts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-10 text-center rounded-xl border border-dashed border-border/70 bg-card">
          <div className="h-10 w-10 rounded-xl bg-muted/70 flex items-center justify-center text-muted-foreground/60 mb-2">
            <FileText className="h-5 w-5" />
          </div>
          <h4 className="text-sm font-semibold text-foreground mb-1">Sin contratos asociados</h4>
          <p className="text-xs text-muted-foreground max-w-sm mb-3">
            No hay contratos comerciales activos registrados para este establecimiento.
          </p>
          <Link href={`/clientes/${clientId}/establecimientos/${establishmentId}/contratos/nuevo`}>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Crear primer contrato
            </Button>
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-border/60 overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent border-border/60">
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Tipo de Contrato
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Monto Mensual
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Vigencia
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Bolsa Horas
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Estado
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-right text-muted-foreground">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contracts.map((contract) => (
                <TableRow
                  key={contract.id}
                  className="hover:bg-muted/20 transition-colors border-border/40"
                >
                  <TableCell className="py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-sm text-foreground">
                          {contract.contractType.replace(/_/g, " ")}
                        </span>
                        {contract.service?.name && (
                          <span className="text-xs text-primary font-medium">
                            {contract.service.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <span className="font-bold text-sm text-foreground font-mono">
                      {formatCurrency(contract.monthlyAmount, contract.currency)}
                    </span>
                    <span className="text-xs text-muted-foreground"> / mes</span>
                  </TableCell>
                  <TableCell className="py-3 text-xs text-muted-foreground">
                    <span>{formatDate(contract.startDate)}</span>
                    <span className="mx-1">→</span>
                    <span>{contract.endDate ? formatDate(contract.endDate) : "Indefinido"}</span>
                  </TableCell>
                  <TableCell className="py-3 text-xs text-foreground font-mono">
                    {contract.hoursBundleTotal ? `${contract.hoursBundleTotal}h` : "-"}
                  </TableCell>
                  <TableCell className="py-3">
                    <ContractStatusBadge status={contract.status} />
                  </TableCell>
                  <TableCell className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {contract.fileUrl && (
                        <a
                          href={contract.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={contract.fileName || "contrato.pdf"}
                          title="Ver documento PDF adjunto"
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                        </a>
                      )}
                      <Link
                        href={`/clientes/${clientId}/establecimientos/${establishmentId}/contratos/${contract.id}/edit`}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted"
                          title="Editar contrato"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                      <DeleteContractDialog
                        clientId={clientId}
                        establishmentId={establishmentId}
                        contractId={contract.id}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
