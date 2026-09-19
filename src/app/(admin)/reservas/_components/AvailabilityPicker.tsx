"use client";

import * as React from "react";
import { Users, ShieldCheck, Clock, AlertCircle, RefreshCw, Star, Search, X } from "lucide-react";
import { useAvailability } from "../_hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { StaffAssignmentRole } from "@/@core";

export interface SelectedStaffAssignment {
  staffMemberId: number;
  assignmentRole: StaffAssignmentRole;
}

interface AvailabilityPickerProps {
  serviceId?: number;
  startAt?: string;
  endAt?: string;
  excludeReservationId?: string;
  initialLeadId?: number;
  className?: string;
  selectedStaff?: SelectedStaffAssignment[];
  onStaffChange?: (staff: SelectedStaffAssignment[]) => void;
}

export function AvailabilityPicker({
  serviceId,
  startAt,
  endAt,
  excludeReservationId,
  initialLeadId,
  className = "",
  selectedStaff,
  onStaffChange,
}: AvailabilityPickerProps) {
  const isParamsReady = Boolean(serviceId && serviceId > 0 && startAt && endAt);
  const [nameSearch, setNameSearch] = React.useState("");

  const {
    data: staffList,
    isLoading,
    isFetching,
    refetch,
  } = useAvailability({
    serviceId: serviceId ?? 0,
    startAt: startAt ?? "",
    endAt: endAt ?? "",
    excludeReservationId,
  });

  const lastStaffListRef = React.useRef<typeof staffList | null>(null);

  // Pre-seleccionar automáticamente al líder actual si está disponible en la ventana consultada
  React.useEffect(() => {
    if (!staffList || !onStaffChange) return;
    if (lastStaffListRef.current === staffList) return;
    lastStaffListRef.current = staffList;

    const availableIds = new Set(staffList.map((s) => s.id));
    const currentSelected = selectedStaff || [];

    // Filtrar asignados que ya no estén disponibles en este nuevo horario
    let updated = currentSelected.filter((s) => availableIds.has(s.staffMemberId));

    // Si hay un líder inicial y está disponible en la lista
    if (initialLeadId && availableIds.has(initialLeadId)) {
      const isLeadAlreadySelected = updated.some((s) => s.staffMemberId === initialLeadId);
      if (!isLeadAlreadySelected) {
        updated = [
          { staffMemberId: initialLeadId, assignmentRole: "LEAD" as StaffAssignmentRole },
          ...updated.map((s) =>
            s.assignmentRole === "LEAD"
              ? { ...s, assignmentRole: "OPERATIVE" as StaffAssignmentRole }
              : s,
          ),
        ];
      } else {
        updated = updated.map((s) =>
          s.staffMemberId === initialLeadId
            ? { ...s, assignmentRole: "LEAD" as StaffAssignmentRole }
            : s,
        );
      }
    }

    // Asegurar que si hay colaboradores seleccionados, al menos uno sea LEAD
    if (updated.length > 0 && !updated.some((s) => s.assignmentRole === "LEAD")) {
      updated = updated.map((s, idx) =>
        idx === 0 ? { ...s, assignmentRole: "LEAD" as StaffAssignmentRole } : s,
      );
    }

    const isDifferent =
      updated.length !== currentSelected.length ||
      updated.some(
        (u, i) =>
          u.staffMemberId !== currentSelected[i]?.staffMemberId ||
          u.assignmentRole !== currentSelected[i]?.assignmentRole,
      );

    if (isDifferent) {
      onStaffChange(updated);
    }
  }, [staffList, initialLeadId, onStaffChange, selectedStaff]);

  const handleToggleStaff = (staffId: number) => {
    if (!onStaffChange || !selectedStaff) return;
    const isCurrentlySelected = selectedStaff.some((s) => s.staffMemberId === staffId);

    if (isCurrentlySelected) {
      let updated = selectedStaff.filter((s) => s.staffMemberId !== staffId);
      // Si eliminamos al LEAD y quedan otros, asegurar que el primero sea LEAD
      if (updated.length > 0 && !updated.some((s) => s.assignmentRole === "LEAD")) {
        updated = updated.map((s, idx) => (idx === 0 ? { ...s, assignmentRole: "LEAD" } : s));
      }
      onStaffChange(updated);
    } else {
      // Si es el primero seleccionado, asignarlo como LEAD; sino OPERATIVE
      const role: StaffAssignmentRole = selectedStaff.length === 0 ? "LEAD" : "OPERATIVE";
      onStaffChange([...selectedStaff, { staffMemberId: staffId, assignmentRole: role }]);
    }
  };

  const handleRoleChange = (staffId: number, newRole: StaffAssignmentRole) => {
    if (!onStaffChange || !selectedStaff) return;
    let updated = selectedStaff.map((s) =>
      s.staffMemberId === staffId ? { ...s, assignmentRole: newRole } : s,
    );

    // Asegurar que exista al menos un LEAD
    if (!updated.some((s) => s.assignmentRole === "LEAD") && updated.length > 0) {
      updated = updated.map((s, idx) => (idx === 0 ? { ...s, assignmentRole: "LEAD" } : s));
    }
    onStaffChange(updated);
  };

  const selectedCount = selectedStaff?.length || 0;

  const filteredStaff = React.useMemo(() => {
    if (!staffList) return [];
    const q = nameSearch.trim().toLowerCase();
    if (!q) return staffList;
    return staffList.filter(
      (s) =>
        s.firstName?.toLowerCase().includes(q) ||
        s.lastName?.toLowerCase().includes(q),
    );
  }, [staffList, nameSearch]);

  if (!isParamsReady) {
    return (
      <div
        className={`rounded-lg border border-dashed border-border/70 p-5 text-center bg-muted/20 ${className}`}
      >
        <Clock className="h-6 w-6 text-muted-foreground/50 mx-auto mb-1.5" />
        <p className="text-xs font-medium text-muted-foreground">
          Selecciona fecha y hora de inicio para consultar disponibilidad
        </p>
        <p className="text-[11px] text-muted-foreground/60 mt-0.5">
          El sistema filtrará automáticamente los colaboradores activos con cobertura IPS.
        </p>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border border-border/60 bg-card p-4 space-y-3 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold text-foreground">
            Disponibilidad y Asignación de Equipo
          </span>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-muted-foreground hover:text-foreground"
          onClick={() => refetch()}
          disabled={isLoading || isFetching}
          title="Actualizar disponibilidad"
        >
          <RefreshCw
            className={`h-3 w-3 ${isLoading || isFetching ? "animate-spin" : ""}`}
          />
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : !staffList || staffList.length === 0 ? (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-600 dark:text-amber-400 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Sin personal elegible en este horario</p>
            <p className="text-[11px] opacity-80 mt-0.5">
              No se encontraron colaboradores disponibles sin solapamientos y con cobertura IPS
              vigente para la ventana seleccionada. Elige otro horario para poder asignar un equipo.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {initialLeadId && !staffList.some((s) => s.id === initialLeadId) && (
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-2.5 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                El líder actual de la reserva no está disponible en este horario. Debes seleccionar un nuevo líder de la lista.
              </span>
            </div>
          )}

          {/* Buscador de nombre */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Buscar por nombre..."
              value={nameSearch}
              onChange={(e) => setNameSearch(e.target.value)}
              className="pl-8 text-xs h-8 bg-muted/30 border-border/60"
            />
            {nameSearch && (
              <button
                type="button"
                onClick={() => setNameSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>
              {nameSearch
                ? `${filteredStaff.length} de ${staffList.length} colaborador${staffList.length === 1 ? "" : "es"}:`
                : `${staffList.length} colaborador${staffList.length === 1 ? "" : "es"} elegible${staffList.length === 1 ? "" : "s"}:`
              }
            </span>
            {onStaffChange && (
              <span className="font-medium text-foreground">
                {selectedCount} seleccionado{selectedCount === 1 ? "" : "s"}
              </span>
            )}
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {filteredStaff.length === 0 && nameSearch && (
              <p className="text-center text-xs text-muted-foreground py-4">
                Sin resultados para &quot;{nameSearch}&quot;
              </p>
            )}
            {filteredStaff.map((staff) => {
              const assignment = selectedStaff?.find((s) => s.staffMemberId === staff.id);
              const isSelected = Boolean(assignment);
              const role = assignment?.assignmentRole || "OPERATIVE";
              const isCurrentLead = staff.id === initialLeadId;

              return (
                <div
                  key={staff.id}
                  onClick={() => onStaffChange && handleToggleStaff(staff.id)}
                  className={cn(
                    "flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-all duration-200",
                    onStaffChange ? "cursor-pointer" : "",
                    isSelected
                      ? "border-primary/50 bg-primary/5 shadow-xs"
                      : "border-border/60 bg-muted/20 hover:border-border hover:bg-muted/40",
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {onStaffChange && (
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => handleToggleStaff(staff.id)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Seleccionar a ${staff.firstName} ${staff.lastName}`}
                      />
                    )}
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-[11px] font-semibold shrink-0">
                      {staff.firstName?.charAt(0) || "C"}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-medium text-foreground text-xs truncate">
                          {staff.firstName} {staff.lastName}
                        </span>
                        {isCurrentLead && (
                          <span className="inline-flex items-center text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                            Líder actual
                          </span>
                        )}
                        {isSelected && role === "LEAD" && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-500">
                            <Star className="h-2.5 w-2.5 fill-amber-500" /> Líder
                          </span>
                        )}
                      </div>
                      {staff.hasIpsCoverage && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                          <ShieldCheck className="h-3 w-3" /> IPS Activo
                        </span>
                      )}
                    </div>
                  </div>

                  {onStaffChange && isSelected && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0 flex items-center gap-1.5"
                    >
                      <Select
                        value={role}
                        onValueChange={(val) =>
                          handleRoleChange(staff.id, val as StaffAssignmentRole)
                        }
                      >
                        <SelectTrigger className="h-7 text-[11px] px-2 w-28 bg-background font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="z-50">
                          <SelectItem value="LEAD" className="text-xs">
                            ⭐ Líder
                          </SelectItem>
                          <SelectItem value="OPERATIVE" className="text-xs">
                            🛠️ Operativo
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {onStaffChange && selectedCount === 0 && (
            <p className="text-[11px] text-amber-500 flex items-center gap-1 pt-1">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              Selecciona al menos un colaborador disponible para confirmar la reprogramación.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

