"use client";

import { useState } from "react";
import Link from "next/link";
import { useStaff } from "../_hooks/use-staff";
import { StaffStatusBadge } from "./StaffStatusBadge";
import { DeleteStaffDialog } from "./DeleteStaffDialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StaffStatus } from "@/@core";
import { Eye, Pencil, Plus, Search, UserX } from "lucide-react";
import { getInitials, capitalize } from "@/lib";
import { formatNationalId } from "../_lib/formatters";
import { TablePagination } from "@/components/ui/table-pagination";

export function StaffTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StaffStatus | undefined>();

  const {
    data: staffData,
    isLoading,
    isError,
    error,
  } = useStaff({
    page,
    limit: 10,
    search: search || undefined,
    status,
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (val: string) => {
    setStatus(val === "ALL" ? undefined : (val as StaffStatus));
    setPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Filtros & Barra de herramientas */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border border-border/50 shadow-sm">
        <div className="flex flex-1 gap-3 items-center w-full">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o CI..."
              value={search}
              onChange={handleSearchChange}
              className="pl-9 h-10 bg-background/50 focus:bg-background transition-colors"
            />
          </div>
          <Select value={status ?? "ALL"} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[180px] h-10 bg-background/50">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los estados</SelectItem>
              <SelectItem value={StaffStatus.ACTIVE}>Activo</SelectItem>
              <SelectItem value={StaffStatus.INACTIVE}>Inactivo</SelectItem>
              <SelectItem value={StaffStatus.ON_LEAVE}>De Licencia</SelectItem>
              <SelectItem value={StaffStatus.TERMINATED}>Desvinculado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Link href="/personal/nuevo">
          <Button className="h-10 font-medium gap-2 shadow-sm transition-all hover:shadow">
            <Plus className="h-4 w-4" />
            Nuevo Colaborador
          </Button>
        </Link>
      </div>

      {/* Tabla con diseño refinado */}
      <div className="rounded-xl border border-border/50 bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="w-[280px]">Colaborador</TableHead>
              <TableHead>CI</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Sucursal</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right pr-6">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && !staffData ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/40">
                  <TableCell>
                    <Skeleton className="h-10 w-48 rounded-md" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-24 rounded" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-32 rounded" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-24 rounded" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-8 w-20 ml-auto rounded-md" />
                  </TableCell>
                </TableRow>
              ))
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-destructive">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <UserX className="h-8 w-8 text-destructive/50" />
                    <p className="text-sm font-medium">
                      {(error as { response?: { data?: { message?: string } } })?.response?.data
                        ?.message || "Error al cargar los colaboradores de la empresa."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : !staffData?.data || staffData.data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <UserX className="h-8 w-8 text-muted-foreground/50" />
                    <p className="text-sm">No se encontraron colaboradores.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              staffData.data.map((staff) => (
                <TableRow
                  key={staff.id}
                  className="hover:bg-muted/40 transition-colors border-border/40"
                >
                  <TableCell className="font-medium py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border border-primary/20">
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                          {getInitials(staff.firstName, staff.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-semibold text-sm leading-tight text-foreground">
                          {capitalize(`${staff.firstName} ${staff.lastName}`)}
                        </span>
                        <span className="text-xs text-muted-foreground">{staff.email || "-"}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-mono text-muted-foreground">
                    {formatNationalId(staff.nationalId)}
                  </TableCell>
                  <TableCell className="text-sm">{staff.position}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {staff.assignedLocation || "-"}
                  </TableCell>
                  <TableCell>
                    <StaffStatusBadge status={staff.status} />
                  </TableCell>
                  <TableCell className="text-right pr-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/personal/${staff.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted"
                          title="Ver detalle"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/personal/${staff.id}/edit`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted"
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <DeleteStaffDialog
                        staffId={staff.id}
                        staffName={`${staff.firstName} ${staff.lastName}`}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación Reutilizable */}
      {staffData && (
        <TablePagination
          page={page}
          total={staffData.meta?.total ?? (staffData as unknown as { total?: number })?.total ?? 0}
          limit={staffData.meta?.limit ?? (staffData as unknown as { limit?: number })?.limit ?? 10}
          onPageChange={setPage}
          entityName="colaboradores"
        />
      )}
    </div>
  );
}
