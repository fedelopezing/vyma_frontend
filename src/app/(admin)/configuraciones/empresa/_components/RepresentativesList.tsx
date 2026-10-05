"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { RepresentativeDrawer } from "./RepresentativeDrawer";
import { deleteRepresentative } from "../_actions";
import type { LegalRepresentative } from "@/@core";
import { formatDate } from "@/lib/utils";
import { Plus, Users, Edit2, Trash2, Loader2, UserCheck, AlertTriangle } from "lucide-react";

interface RepresentativesListProps {
  initialRepresentatives: LegalRepresentative[];
}

export const RepresentativesList: React.FC<RepresentativesListProps> = ({
  initialRepresentatives,
}) => {
  const [representatives, setRepresentatives] = useState<LegalRepresentative[]>(
    initialRepresentatives,
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRep, setSelectedRep] = useState<LegalRepresentative | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const router = useRouter();

  const handleOpenCreate = () => {
    setSelectedRep(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (rep: LegalRepresentative) => {
    setSelectedRep(rep);
    setDrawerOpen(true);
  };

  const confirmDelete = () => {
    if (!deleteTargetId) return;

    startDeleteTransition(async () => {
      const res = await deleteRepresentative(deleteTargetId);
      if (res.success) {
        toast.success("Representante legal eliminado");
        setRepresentatives((prev) => prev.filter((r) => r.id !== deleteTargetId));
        setDeleteTargetId(null);
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <>
      <Card className="border border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/40 pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-md bg-primary/10 text-primary">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-semibold">
                  Representantes Legales y Apoderados
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                  Personas físicas o jurídicas facultadas legalmente ante entidades fiscales y bancarias.
                </CardDescription>
              </div>
            </div>
            <Button onClick={handleOpenCreate} className="gap-2">
              <Plus className="w-4 h-4" />
              <span>Nuevo Representante</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {representatives.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-muted/60 flex items-center justify-center mx-auto mb-3 text-muted-foreground">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold mb-1">Sin representantes asignados</h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                No hay apoderados o firmantes registrados para esta empresa. Agregue el primer representante legal.
              </p>
              <Button onClick={handleOpenCreate} variant="outline" size="sm" className="gap-2">
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Representante</span>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre y Apellido</TableHead>
                  <TableHead>Identificación</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead>Inicio Poder</TableHead>
                  <TableHead>Fin Poder</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {representatives.map((rep) => (
                  <TableRow key={rep.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-muted-foreground" />
                        <span>
                          {rep.firstNames} {rep.lastNames}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-mono bg-muted/50 px-2 py-0.5 rounded-sm">
                        {rep.documentType} {rep.documentNumber}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <div>{rep.email || "-"}</div>
                      <div>{rep.phone || ""}</div>
                    </TableCell>
                    <TableCell className="text-xs">{formatDate(rep.powerStartDate)}</TableCell>
                    <TableCell className="text-xs">
                      {rep.powerEndDate ? formatDate(rep.powerEndDate) : "Indefinido"}
                    </TableCell>
                    <TableCell>
                      {rep.isVigente ? (
                        <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 bg-emerald-500/10">
                          Vigente
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-amber-500/30 text-amber-600 bg-amber-500/10 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Poder vencido</span>
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => handleOpenEdit(rep)}
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTargetId(rep.id)}
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Drawer para Crear / Editar */}
      <RepresentativeDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        representative={selectedRep}
        onSuccess={() => {
          router.refresh();
        }}
      />

      {/* Diálogo de Confirmación de Borrado */}
      <AlertDialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => !open && setDeleteTargetId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar representante legal?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción revocará la ficha del representante legal en el sistema. Los registros históricos o firmas previas no se verán afectados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Eliminando...</span>
                </>
              ) : (
                "Eliminar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
