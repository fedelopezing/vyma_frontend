"use client";

import { useState } from "react";
import { useEstablishmentStaff } from "../_hooks/use-establishment-staff";
import { unassignStaff } from "../_actions/unassign-staff";
import { assignStaff } from "../_actions/assign-staff";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Users, UserX, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib";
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

export function StaffAssignmentList({
  clientId,
  establishmentId,
}: {
  clientId: string;
  establishmentId: string;
}) {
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
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-16 w-full rounded-md" />
      </div>
    );
  }

  // Filtrar staff que ya está asignado para no mostrarlo en el Select
  const assignedStaffIds = assignments?.map((a) => a.staffMemberId) || [];
  const availableStaff = staffData?.data?.filter((s) => !assignedStaffIds.includes(s.id)) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-medium">Personal Asignado</h3>
        <p className="text-sm text-muted-foreground">
          Colaboradores que prestan servicio en esta sede.
        </p>
      </div>

      <div className="flex items-center gap-3 bg-muted/20 p-4 rounded-lg border border-border/50">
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
                      ? "No hay personal disponible"
                      : "Seleccionar colaborador..."
                }
              />
            </SelectTrigger>
            <SelectContent>
              {availableStaff.map((staff) => (
                <SelectItem key={staff.id} value={staff.id.toString()}>
                  {staff.firstName} {staff.lastName} - CI: {formatNationalId(staff.nationalId)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={handleAssign}
          disabled={!selectedStaffId || isAssigning}
          className="whitespace-nowrap"
        >
          {isAssigning ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          Asignar
        </Button>
      </div>

      {!assignments || assignments.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-center border rounded-lg bg-muted/20 border-dashed">
          <Users className="h-10 w-10 text-muted-foreground/50 mb-3" />
          <h4 className="text-sm font-medium mb-1">Sin personal asignado</h4>
          <p className="text-xs text-muted-foreground max-w-[250px]">
            Selecciona un colaborador de la lista superior para asignarlo a esta sede.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="border border-border/50 rounded-lg p-4 bg-card shadow-sm flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border border-primary/20">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                    {assignment.staffMember
                      ? getInitials(
                          assignment.staffMember.firstName,
                          assignment.staffMember.lastName,
                        )
                      : "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold text-sm leading-none mb-1">
                    {assignment.staffMember?.firstName} {assignment.staffMember?.lastName}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {assignment.staffMember?.position} • CI:{" "}
                    {assignment.staffMember
                      ? formatNationalId(assignment.staffMember.nationalId)
                      : "-"}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => handleUnassign(assignment.staffMemberId.toString())}
                disabled={unassigningId === assignment.staffMemberId.toString()}
                title="Remover de la sede"
              >
                {unassigningId === assignment.staffMemberId.toString() ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserX className="h-4 w-4" />
                )}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
