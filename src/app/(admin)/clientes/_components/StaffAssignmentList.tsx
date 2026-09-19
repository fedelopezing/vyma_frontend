"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useEstablishmentStaff } from "../_hooks/use-establishment-staff";
import { unassignStaff } from "../_actions/unassign-staff";
import { assignStaff } from "../_actions/assign-staff";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Users, UserX, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials, capitalize, formatDate } from "@/lib";
import { formatNationalId } from "../../personal/_lib/formatters";
import { toast } from "react-toastify";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStaff } from "../../personal/_hooks/use-staff";
import { StaffStatus } from "@/@core";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function StaffAssignmentList({
  clientId,
  establishmentId,
}: {
  clientId: string;
  establishmentId: string;
}) {
  const queryClient = useQueryClient();
  const { data: assignments, isLoading: isLoadingAssignments } = useEstablishmentStaff(
    clientId,
    establishmentId,
  );
  const { data: staffData, isLoading: isLoadingStaff } = useStaff({
    limit: 100,
    status: StaffStatus.ACTIVE,
  });

  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [unassigningId, setUnassigningId] = useState<string | null>(null);

  const handleAssign = async () => {
    if (!selectedStaffId) return;
    setIsAssigning(true);

    try {
      const result = await assignStaff(clientId, establishmentId, {
        staffMemberId: parseInt(selectedStaffId),
        startDate: new Date().toISOString().split("T")[0],
      });

      if (!result.success) {
        toast.error(
          (result.details && !Array.isArray(result.details) && result.details.staffMemberId?.[0]) ||
            result.error ||
            "Error al asignar",
        );
      } else {
        toast.success("Colaborador asignado correctamente");
        setSelectedStaffId("");
        await queryClient.invalidateQueries({
          queryKey: ["clients", clientId, "establishments", establishmentId, "staff"],
        });
      }
    } catch {
      toast.error("Error inesperado");
    } finally {
      setIsAssigning(false);
    }
  };

  const handleUnassign = async (staffId: string) => {
    setUnassigningId(staffId);
    try {
      const result = await unassignStaff(clientId, establishmentId, staffId);
      if (!result.success) {
        toast.error(result.error || "Error al remover colaborador");
      } else {
        toast.success("Colaborador removido de la sede");
        await queryClient.invalidateQueries({
          queryKey: ["clients", clientId, "establishments", establishmentId, "staff"],
        });
      }
    } catch {
      toast.error("Error inesperado");
    } finally {
      setUnassigningId(null);
    }
  };

  if (isLoadingAssignments) {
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

  // Filtrar staff que ya está asignado para no mostrarlo en el Select
  const assignedStaffIds = assignments?.map((a) => a.staffMemberId) || [];
  const availableStaff = staffData?.data?.filter((s) => !assignedStaffIds.includes(s.id)) || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold tracking-tight text-foreground">Personal Asignado</h3>
            {assignments && assignments.length > 0 && (
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                {assignments.length}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Colaboradores que prestan servicio en esta sede.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 bg-muted/10 p-3.5 rounded-xl border border-border/60">
        <div className="flex-1">
          <Select
            value={selectedStaffId}
            onValueChange={setSelectedStaffId}
            disabled={isLoadingStaff || availableStaff.length === 0}
          >
            <SelectTrigger className="bg-background">
              <SelectValue
                placeholder={
                  isLoadingStaff
                    ? "Cargando personal..."
                    : availableStaff.length === 0
                      ? "No hay personal disponible para asignar"
                      : "Seleccionar colaborador para asignar..."
                }
              />
            </SelectTrigger>
            <SelectContent>
              {availableStaff.map((staff) => {
                const positionName =
                  typeof staff.position === "object" && staff.position !== null
                    ? staff.position.name
                    : staff.position;

                return (
                  <SelectItem key={staff.id} value={staff.id.toString()}>
                    {capitalize(`${staff.firstName} ${staff.lastName}`)}
                    {positionName ? ` (${positionName})` : ""} - CI:{" "}
                    {formatNationalId(staff.nationalId)}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
        <Button
          size="sm"
          onClick={handleAssign}
          disabled={!selectedStaffId || isAssigning}
          className="whitespace-nowrap text-xs font-semibold h-9 shadow-xs"
        >
          {isAssigning ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : null}
          Asignar a Sede
        </Button>
      </div>

      {!assignments || assignments.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-10 text-center rounded-xl border border-dashed border-border/70 bg-card">
          <div className="h-10 w-10 rounded-xl bg-muted/70 flex items-center justify-center text-muted-foreground/60 mb-2">
            <Users className="h-5 w-5" />
          </div>
          <h4 className="text-sm font-semibold text-foreground mb-1">Sin personal asignado</h4>
          <p className="text-xs text-muted-foreground max-w-sm">
            Selecciona un colaborador en el buscador superior para asignarlo a esta sede.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border/60 overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent border-border/60">
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Colaborador
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Cédula (CI)
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Cargo / Puesto
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-muted-foreground">
                  Fecha Asignación
                </TableHead>
                <TableHead className="font-semibold text-xs py-3 text-right text-muted-foreground">
                  Acción
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((assignment) => (
                <TableRow
                  key={assignment.id}
                  className="hover:bg-muted/20 transition-colors border-border/40"
                >
                  <TableCell className="py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-8 w-8 border border-primary/20 shrink-0">
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                          {assignment.staffMember
                            ? getInitials(
                                assignment.staffMember.firstName,
                                assignment.staffMember.lastName,
                              )
                            : "U"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-semibold text-sm text-foreground">
                        {capitalize(
                          `${assignment.staffMember?.firstName || ""} ${assignment.staffMember?.lastName || ""}`,
                        )}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-xs font-mono font-medium text-foreground">
                    {assignment.staffMember
                      ? formatNationalId(assignment.staffMember.nationalId)
                      : "-"}
                  </TableCell>
                  <TableCell className="py-3 text-xs text-muted-foreground">
                    {assignment.staffMember?.position || "-"}
                  </TableCell>
                  <TableCell className="py-3 text-xs text-muted-foreground">
                    {assignment.startDate ? formatDate(assignment.startDate) : "-"}
                  </TableCell>
                  <TableCell className="py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2.5 text-xs text-red-500 hover:bg-red-500/10 hover:text-red-400 gap-1.5 transition-colors"
                      onClick={() => handleUnassign(assignment.staffMemberId.toString())}
                      disabled={unassigningId === assignment.staffMemberId.toString()}
                      title="Remover de la sede"
                    >
                      {unassigningId === assignment.staffMemberId.toString() ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <UserX className="h-3.5 w-3.5" />
                      )}
                      <span>Remover</span>
                    </Button>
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
