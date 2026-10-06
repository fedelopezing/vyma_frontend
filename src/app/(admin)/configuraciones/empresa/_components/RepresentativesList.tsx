"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  SectionCard,
  StatusBadge,
  EntityEmptyState,
  RowActionsMenu,
  ConfirmDeleteDialog,
} from "./shared";
import { RepresentativeDialog } from "./RepresentativeDialog";
import { useDeleteAction } from "../_hooks/use-delete-action";
import { getRepresentatives, deleteRepresentative } from "../_actions";
import type { LegalRepresentative } from "@/@core";
import { formatDate } from "@/lib/utils";
import { Plus, Users, UserCheck } from "lucide-react";

interface RepresentativesListProps {
  initialRepresentatives: LegalRepresentative[];
}

export const RepresentativesList: React.FC<RepresentativesListProps> = ({
  initialRepresentatives,
}) => {
  const [representatives, setRepresentatives] = useState<LegalRepresentative[]>(
    initialRepresentatives,
  );
  const [prevInitialReps, setPrevInitialReps] = useState(initialRepresentatives);

  if (initialRepresentatives !== prevInitialReps) {
    setPrevInitialReps(initialRepresentatives);
    setRepresentatives(initialRepresentatives);
  }

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRep, setSelectedRep] = useState<LegalRepresentative | null>(null);
  const [dialogMode, setDialogMode] = useState<"view" | "edit" | "create">("create");

  const router = useRouter();

  const handleModalSuccess = async () => {
    router.refresh();
    const res = await getRepresentatives();
    if (res.success && res.data) {
      setRepresentatives(res.data);
    }
  };

  const {
    isDialogOpen: isDeleteDialogOpen,
    isPending: isDeleting,
    requestDelete,
    cancelDelete,
    confirmDelete,
  } = useDeleteAction({
    action: deleteRepresentative,
    successMessage: "Representante legal eliminado exitosamente",
    onDeleted: (deletedId) => {
      setRepresentatives((prev) => prev.filter((r) => r.id !== deletedId));
      router.refresh();
    },
  });

  const handleOpenCreate = () => {
    setSelectedRep(null);
    setDialogMode("create");
    setDialogOpen(true);
  };

  const handleOpenView = (rep: LegalRepresentative) => {
    setSelectedRep(rep);
    setDialogMode("view");
    setDialogOpen(true);
  };

  const handleOpenEdit = (rep: LegalRepresentative) => {
    setSelectedRep(rep);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  return (
    <>
      <SectionCard
        icon={<Users className="w-5 h-5" />}
        title="Representantes Legales y Apoderados"
        description="Personas físicas o jurídicas facultadas legalmente ante entidades fiscales y bancarias."
        padded={false}
        action={
          <Button onClick={handleOpenCreate} className="gap-2">
            <Plus className="w-4 h-4" />
            <span>Nuevo Representante</span>
          </Button>
        }
      >
        {representatives.length === 0 ? (
          <EntityEmptyState
            icon={<Users className="w-6 h-6" />}
            title="Sin representantes asignados"
            description="No hay apoderados o firmantes registrados para esta empresa. Registre el primer representante legal para validar la personería."
            action={
              <Button onClick={handleOpenCreate} variant="outline" size="sm" className="gap-2">
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Representante</span>
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b border-border/40">
                  <TableHead className="font-semibold">Nombre y Apellido</TableHead>
                  <TableHead className="font-semibold">Identificación</TableHead>
                  <TableHead className="font-semibold">Contacto</TableHead>
                  <TableHead className="font-semibold">Inicio Poder</TableHead>
                  <TableHead className="font-semibold">Fin Poder</TableHead>
                  <TableHead className="font-semibold">Estado</TableHead>
                  <TableHead className="text-right font-semibold">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {representatives.map((rep) => (
                  <TableRow
                    key={rep.id}
                    onClick={() => handleOpenView(rep)}
                    className="cursor-pointer hover:bg-muted/30 transition-colors border-b border-border/40"
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1 rounded bg-muted/60 text-muted-foreground shrink-0">
                          <UserCheck className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-semibold text-foreground">
                            {rep.firstNames} {rep.lastNames}
                          </div>
                          {rep.profession && (
                            <div className="text-xs text-muted-foreground">{rep.profession}</div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-mono bg-muted/50 px-2 py-0.5 rounded border border-border/40">
                        {rep.documentType} {rep.documentNumber}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <div className="truncate max-w-44">{rep.email || "—"}</div>
                      <div>{rep.phone || ""}</div>
                    </TableCell>
                    <TableCell className="text-xs font-mono tabular-nums">
                      {formatDate(rep.powerStartDate)}
                    </TableCell>
                    <TableCell className="text-xs font-mono tabular-nums">
                      {rep.powerEndDate ? formatDate(rep.powerEndDate) : "Indefinido"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={rep.isVigente ? "active" : "expired"}
                        label={rep.isVigente ? "Vigente" : "Poder vencido"}
                        showDot
                      />
                    </TableCell>
                    <TableCell
                      className="text-right"
                      onClick={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      <RowActionsMenu
                        onView={() => handleOpenView(rep)}
                        onEdit={() => handleOpenEdit(rep)}
                        onDelete={() => requestDelete(rep.id)}
                        ariaLabel={`Acciones para ${rep.firstNames} ${rep.lastNames}`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>

      {/* Modal para Ver / Crear / Editar */}
      <RepresentativeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        representative={selectedRep}
        mode={dialogMode}
        onModeChange={setDialogMode}
        onSuccess={handleModalSuccess}
      />

      {/* Diálogo de Confirmación de Borrado */}
      <ConfirmDeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => !open && cancelDelete()}
        title="¿Eliminar representante legal?"
        description="Esta acción revocará la ficha del representante legal en el sistema. Los registros históricos o firmas previas no se verán afectados."
        isPending={isDeleting}
        onConfirm={confirmDelete}
      />
    </>
  );
};
