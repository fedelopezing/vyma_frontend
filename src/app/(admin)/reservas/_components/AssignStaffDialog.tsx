"use client";

import * as React from "react";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import {
  Users,
  ShieldCheck,
  Trash2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { assignStaff } from "../_actions";
import { useAvailability } from "../_hooks";
import { useStaff } from "@/app/(admin)/personal/_hooks/use-staff";
import type { AssignedStaffDto, StaffAssignmentRole } from "@/@core";
import { STAFF_ROLES } from "../_types";

interface AssignStaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reservationId: string;
  serviceId?: number;
  scheduledAt?: string;
  scheduledEndAt?: string | null;
  currentAssignments?: AssignedStaffDto[];
  onSuccess?: () => void;
}

interface LocalAssignment {
  staffMemberId: number;
  assignmentRole: StaffAssignmentRole;
  fullName?: string;
  hasIps?: boolean;
}

interface ContentProps {
  reservationId: string;
  serviceId?: number;
  scheduledAt?: string;
  scheduledEndAt?: string | null;
  currentAssignments?: AssignedStaffDto[];
  onClose: () => void;
  onSuccess?: () => void;
}

function AssignStaffFormContent({
  reservationId,
  serviceId,
  scheduledAt,
  scheduledEndAt,
  currentAssignments = [],
  onClose,
  onSuccess,
}: ContentProps) {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = React.useTransition();

  // Query available staff if dates and serviceId are present
  const { data: availableStaff, isLoading: loadingAvailable } = useAvailability({
    serviceId: serviceId ?? 0,
    startAt: scheduledAt ?? "",
    endAt: scheduledEndAt ?? "",
  });

  // Also query general active staff as fallback or catalogue
  const { data: allStaffData, isLoading: loadingAllStaff } = useStaff({
    limit: 100,
  });

  const staffPool = React.useMemo(() => {
    if (availableStaff && availableStaff.length > 0) {
      return availableStaff.map((s) => ({
        id: s.id,
        name: `${s.firstName} ${s.lastName}`,
        hasIps: s.hasIpsCoverage,
      }));
    }
    const list = allStaffData?.data || [];
    return list.map((s) => ({
      id: s.id,
      name: `${s.firstName} ${s.lastName}`,
      hasIps: s.hasIpsCoverage,
    }));
  }, [availableStaff, allStaffData]);

  // Initialize assignments state
  const [assignments, setAssignments] = React.useState<LocalAssignment[]>(() => {
    return (currentAssignments || []).map((a) => ({
      staffMemberId: a.staffMemberId,
      assignmentRole: a.assignmentRole,
      fullName: a.firstName ? `${a.firstName} ${a.lastName ?? ""}` : undefined,
      hasIps: a.complianceIpsOk,
    }));
  });

  const handleAddMember = (staffIdStr: string) => {
    const staffId = Number(staffIdStr);
    if (!staffId || assignments.some((a) => a.staffMemberId === staffId)) return;

    const found = staffPool.find((s) => s.id === staffId);
    const defaultRole: StaffAssignmentRole = assignments.some((a) => a.assignmentRole === "LEAD")
      ? "OPERATIVE"
      : "LEAD";

    setAssignments((prev) => [
      ...prev,
      {
        staffMemberId: staffId,
        assignmentRole: defaultRole,
        fullName: found?.name ?? `Colaborador #${staffId}`,
        hasIps: found?.hasIps,
      },
    ]);
  };

  const handleRemoveMember = (staffId: number) => {
    setAssignments((prev) => prev.filter((a) => a.staffMemberId !== staffId));
  };

  const handleRoleChange = (staffId: number, role: StaffAssignmentRole) => {
    setAssignments((prev) =>
      prev.map((a) => (a.staffMemberId === staffId ? { ...a, assignmentRole: role } : a)),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignments.length) {
      toast.error("Debes asignar al menos un colaborador a la reserva");
      return;
    }

    startTransition(async () => {
      const payload = {
        staffAssignments: assignments.map((a) => ({
          staffMemberId: a.staffMemberId,
          assignmentRole: a.assignmentRole,
        })),
      };

      const res = await assignStaff(reservationId, payload);
      if (res.success) {
        toast.success("Equipo de trabajo asignado correctamente");
        queryClient.invalidateQueries({ queryKey: ["reservation", reservationId] });
        queryClient.invalidateQueries({ queryKey: ["reservations"] });
        onClose();
        onSuccess?.();
      } else {
        toast.error(res.error || "No se pudo asignar el personal a la reserva");
      }
    });
  };

  const unassignedStaff = staffPool.filter(
    (s) => !assignments.some((a) => a.staffMemberId === s.id),
  );

  const isLoading = loadingAvailable || loadingAllStaff;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
      {/* Selector para agregar colaborador */}
      <div className="space-y-1.5">
        <Label className="text-xs font-medium">Agregar Colaborador</Label>
        <div className="flex gap-2">
          <Select onValueChange={handleAddMember} disabled={isLoading || isPending}>
            <SelectTrigger className="text-xs">
              <SelectValue
                placeholder={
                  isLoading
                    ? "Cargando colaboradores..."
                    : unassignedStaff.length > 0
                      ? "Seleccionar de la lista de disponibles..."
                      : "No hay más colaboradores disponibles"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {unassignedStaff.map((staff) => (
                <SelectItem key={staff.id} value={String(staff.id)} className="text-xs">
                  <div className="flex items-center justify-between w-full gap-2">
                    <span>{staff.name}</span>
                    {staff.hasIps && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500 font-medium">
                        <ShieldCheck className="h-3 w-3" /> IPS
                      </span>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Lista de asignaciones actuales */}
      <div className="space-y-2">
        <Label className="text-xs font-medium">
          Colaboradores Asignados ({assignments.length})
        </Label>

        {assignments.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border/70 p-6 text-center text-xs text-muted-foreground bg-muted/20">
            <AlertCircle className="h-6 w-6 mx-auto mb-1 text-muted-foreground/60" />
            <p>No hay colaboradores asignados todavía.</p>
            <p className="text-[11px] text-muted-foreground/60 mt-0.5">
              Selecciona uno arriba para comenzar a armar la cuadrilla.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {assignments.map((assignment) => (
              <div
                key={assignment.staffMemberId}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-border/50 bg-card/60 transition-all duration-200"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold shrink-0">
                    {assignment.fullName?.charAt(0) || "#"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">
                      {assignment.fullName || `Colaborador #${assignment.staffMemberId}`}
                    </p>
                    {assignment.hasIps && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500">
                        <ShieldCheck className="h-2.5 w-2.5" /> Cobertura IPS OK
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Select
                    value={assignment.assignmentRole}
                    onValueChange={(val) =>
                      handleRoleChange(
                        assignment.staffMemberId,
                        val as StaffAssignmentRole,
                      )
                    }
                    disabled={isPending}
                  >
                    <SelectTrigger className="h-7 text-xs w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STAFF_ROLES.map((role) => (
                        <SelectItem key={role} value={role} className="text-xs">
                          {role === "LEAD" ? "👑 Líder" : "👤 Operativo"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive transition-colors"
                    onClick={() => handleRemoveMember(assignment.staffMemberId)}
                    disabled={isPending}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <DialogFooter className="gap-2 sm:gap-0 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={isPending}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isPending || assignments.length === 0}
        >
          {isPending && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
          Confirmar Asignación
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AssignStaffDialog({
  open,
  onOpenChange,
  reservationId,
  serviceId,
  scheduledAt,
  scheduledEndAt,
  currentAssignments = [],
  onSuccess,
}: AssignStaffDialogProps) {
  React.useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => {
        document.body.style.pointerEvents = "";
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  React.useEffect(() => {
    return () => {
      document.body.style.pointerEvents = "";
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-lg"
        onCloseAutoFocus={() => {
          document.body.style.pointerEvents = "";
        }}
      >
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold">Asignar Colaboradores</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Configura la cuadrilla asignada y sus roles para esta reserva.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {open && Boolean(reservationId) && (
          <AssignStaffFormContent
            key={reservationId}
            reservationId={reservationId}
            serviceId={serviceId}
            scheduledAt={scheduledAt}
            scheduledEndAt={scheduledEndAt}
            currentAssignments={currentAssignments}
            onClose={() => onOpenChange(false)}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
