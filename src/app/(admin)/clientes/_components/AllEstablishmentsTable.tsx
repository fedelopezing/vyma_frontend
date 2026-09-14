"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useAllEstablishments } from "../_hooks/use-all-establishments";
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
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/ui/table-pagination";
import { getInitials, capitalize } from "@/lib";
import { ClientType } from "@/@core";
import { EstablishmentTypeBadge } from "./EstablishmentTypeBadge";
import {
  Building2,
  Building,
  Store,
  Search,
  MapPin,
  Radar,
  Eye,
  Phone,
  Mail,
  X,
  ArrowUpRight,
  FilterX,
} from "lucide-react";

type FilterType = "ALL" | "HEADQUARTERS" | "BRANCH" | "GEOFENCE";

export function AllEstablishmentsTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<FilterType>("ALL");
  const limit = 10;

  const { data: establishments, isLoading } = useAllEstablishments();

  // Métricas agregadas
  const stats = useMemo(() => {
    if (!establishments) return { total: 0, headquarters: 0, branches: 0, withGeofence: 0 };
    return {
      total: establishments.length,
      headquarters: establishments.filter((e) => e.isHeadquarters).length,
      branches: establishments.filter((e) => !e.isHeadquarters).length,
      withGeofence: establishments.filter((e) => e.geofenceRadiusMeters && e.geofenceRadiusMeters > 0).length,
    };
  }, [establishments]);

  // Filtrado reactivo en cliente
  const filtered = useMemo(() => {
    if (!establishments) return [];

    return establishments.filter((est) => {
      // Filtro por tipo o condición
      if (typeFilter === "HEADQUARTERS" && !est.isHeadquarters) return false;
      if (typeFilter === "BRANCH" && est.isHeadquarters) return false;
      if (typeFilter === "GEOFENCE" && (!est.geofenceRadiusMeters || est.geofenceRadiusMeters <= 0)) return false;

      // Filtro de búsqueda
      if (!search.trim()) return true;

      const q = search.toLowerCase();
      const clientName = est.client
        ? est.client.clientType === ClientType.PERSONA_FISICA
          ? `${est.client.firstName || ""} ${est.client.lastName || ""}`
          : est.client.fantasyName || est.client.businessName || ""
        : "";

      return (
        est.name.toLowerCase().includes(q) ||
        clientName.toLowerCase().includes(q) ||
        (est.client?.ruc && est.client.ruc.toLowerCase().includes(q)) ||
        (est.address?.displayName && est.address.displayName.toLowerCase().includes(q)) ||
        (est.address?.city && est.address.city.toLowerCase().includes(q)) ||
        (est.address?.state && est.address.state.toLowerCase().includes(q)) ||
        (est.cadastralAccount && est.cadastralAccount.toLowerCase().includes(q))
      );
    });
  }, [establishments, search, typeFilter]);

  // Paginación en cliente
  const paginatedData = useMemo(() => {
    const start = (page - 1) * limit;
    return filtered.slice(start, start + limit);
  }, [filtered, page, limit]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setTypeFilter("ALL");
    setPage(1);
  };

  const handleTypeChange = (val: FilterType) => {
    setTypeFilter(val);
    setPage(1);
  };

  return (
    <div className="space-y-5">
        {/* KPI Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          {/* Total */}
          <button
            type="button"
            onClick={() => handleTypeChange("ALL")}
            className={`flex items-center gap-3.5 p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
              typeFilter === "ALL"
                ? "bg-primary/5 border-primary/40 shadow-xs ring-1 ring-primary/20"
                : "bg-card border-border/60 hover:border-border hover:bg-muted/30"
            }`}
          >
            <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Building className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Total Sedes</p>
              <div className="text-xl font-bold text-foreground tracking-tight">
                {isLoading ? <Skeleton className="h-6 w-10 mt-0.5" /> : stats.total}
              </div>
            </div>
          </button>

          {/* Casas Matrices */}
          <button
            type="button"
            onClick={() => handleTypeChange("HEADQUARTERS")}
            className={`flex items-center gap-3.5 p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
              typeFilter === "HEADQUARTERS"
                ? "bg-primary/5 border-primary/40 shadow-xs ring-1 ring-primary/20"
                : "bg-card border-border/60 hover:border-border hover:bg-muted/30"
            }`}
          >
            <div className="h-10 w-10 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Casas Matrices</p>
              <div className="text-xl font-bold text-foreground tracking-tight">
                {isLoading ? <Skeleton className="h-6 w-8 mt-0.5" /> : stats.headquarters}
              </div>
            </div>
          </button>

          {/* Sucursales */}
          <button
            type="button"
            onClick={() => handleTypeChange("BRANCH")}
            className={`flex items-center gap-3.5 p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
              typeFilter === "BRANCH"
                ? "bg-primary/5 border-primary/40 shadow-xs ring-1 ring-primary/20"
                : "bg-card border-border/60 hover:border-border hover:bg-muted/30"
            }`}
          >
            <div className="h-10 w-10 rounded-lg bg-secondary text-muted-foreground flex items-center justify-center shrink-0">
              <Store className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Sucursales</p>
              <div className="text-xl font-bold text-foreground tracking-tight">
                {isLoading ? <Skeleton className="h-6 w-8 mt-0.5" /> : stats.branches}
              </div>
            </div>
          </button>

          {/* Con Geocerca */}
          <button
            type="button"
            onClick={() => handleTypeChange("GEOFENCE")}
            className={`flex items-center gap-3.5 p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
              typeFilter === "GEOFENCE"
                ? "bg-primary/5 border-primary/40 shadow-xs ring-1 ring-primary/20"
                : "bg-card border-border/60 hover:border-border hover:bg-muted/30"
            }`}
          >
            <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Radar className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Con Geocerca</p>
              <div className="text-xl font-bold text-foreground tracking-tight">
                {isLoading ? <Skeleton className="h-6 w-8 mt-0.5" /> : stats.withGeofence}
              </div>
            </div>
          </button>
        </div>

        {/* Barra de Filtros & Búsqueda */}
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-card p-3.5 rounded-xl border border-border/60 shadow-xs">
          <div className="flex flex-1 flex-wrap gap-2.5 items-center w-full">
            {/* Input con Icono de Búsqueda y Botón Limpiar */}
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
              <Input
                placeholder="Buscar por sede, cliente, RUC, ciudad o cuenta catastral..."
                value={search}
                onChange={handleSearchChange}
                className="pl-9 pr-8 h-9 text-sm bg-background/50 focus:bg-background transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Selector de Tipo */}
            <Select value={typeFilter} onValueChange={handleTypeChange}>
              <SelectTrigger className="w-[180px] h-9 text-sm bg-background/50">
                <SelectValue placeholder="Tipo de Sede" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todas las sedes</SelectItem>
                <SelectItem value="HEADQUARTERS">Solo Casa Matriz</SelectItem>
                <SelectItem value="BRANCH">Solo Sucursales</SelectItem>
                <SelectItem value="GEOFENCE">Con Geocerca activa</SelectItem>
              </SelectContent>
            </Select>

            {(search || typeFilter !== "ALL") && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground gap-1.5"
              >
                <FilterX className="h-3.5 w-3.5" />
                Limpiar filtros
              </Button>
            )}
          </div>

          {/* Contador de resultados */}
          {establishments && (
            <div className="text-xs text-muted-foreground font-medium px-2.5 py-1 rounded-full bg-muted/60 border border-border/40 whitespace-nowrap self-end sm:self-auto">
              <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "sede encontrada" : "sedes encontradas"}
            </div>
          )}
        </div>

        {/* Tabla */}
        <div className="rounded-xl border border-border/60 bg-card overflow-hidden shadow-xs">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent border-border/60">
                <TableHead className="w-[280px] font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Establecimiento
                </TableHead>
                <TableHead className="w-[240px] font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Cliente
                </TableHead>
                <TableHead className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Ubicación
                </TableHead>
                <TableHead className="hidden md:table-cell font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Geocerca
                </TableHead>
                <TableHead className="hidden lg:table-cell font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Contacto
                </TableHead>
                <TableHead className="text-right pr-6 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && !establishments ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i} className="border-border/40">
                    <TableCell className="py-3">
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-40 rounded" />
                        <Skeleton className="h-3 w-24 rounded" />
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <div className="space-y-1">
                          <Skeleton className="h-3.5 w-28 rounded" />
                          <Skeleton className="h-2.5 w-16 rounded" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <Skeleton className="h-4 w-48 rounded" />
                    </TableCell>
                    <TableCell className="hidden md:table-cell py-3">
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </TableCell>
                    <TableCell className="hidden lg:table-cell py-3">
                      <Skeleton className="h-4 w-28 rounded" />
                    </TableCell>
                    <TableCell className="py-3">
                      <Skeleton className="h-8 w-16 ml-auto rounded-md" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-16 text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-3 max-w-sm mx-auto">
                      <div className="h-12 w-12 rounded-2xl bg-muted/80 flex items-center justify-center text-muted-foreground/60">
                        <Building className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-foreground">
                          No se encontraron establecimientos
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {search || typeFilter !== "ALL"
                            ? "Ninguna sede coincide con los filtros aplicados. Intenta modificarlos o restablecerlos."
                            : "Aún no se han registrado establecimientos en el sistema."}
                        </p>
                      </div>
                      {(search || typeFilter !== "ALL") && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleClearFilters}
                          className="mt-2 text-xs gap-1.5"
                        >
                          <FilterX className="h-3.5 w-3.5" />
                          Restablecer búsqueda
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedData.map((est) => {
                  const rawClientName = est.client
                    ? est.client.clientType === ClientType.PERSONA_FISICA
                      ? `${est.client.firstName || ""} ${est.client.lastName || ""}`.trim()
                      : est.client.fantasyName || est.client.businessName
                    : "Cliente no disponible";
                  const clientName = capitalize(rawClientName);

                  const addressText =
                    est.address?.displayName ||
                    [est.address?.city, est.address?.state].filter(Boolean).join(", ") ||
                    est.locationReference ||
                    "-";

                  return (
                    <TableRow
                      key={est.id}
                      className="group hover:bg-muted/30 transition-colors border-border/40"
                    >
                      {/* Establecimiento & Badge */}
                      <TableCell className="font-medium py-3.5">
                        <div className="flex flex-col items-start gap-1.5">
                          <span className="font-semibold text-sm leading-snug text-foreground group-hover:text-primary transition-colors">
                            {est.name}
                          </span>
                          <EstablishmentTypeBadge isHeadquarters={est.isHeadquarters} />
                          {est.cadastralAccount && (
                            <span className="text-[11px] font-mono text-muted-foreground/80">
                              Cta. Catastral: {est.cadastralAccount}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Cliente */}
                      <TableCell className="py-3.5">
                        <Link
                          href={`/clientes/${est.clientId}`}
                          className="group/client flex items-center gap-2.5 hover:opacity-85 transition-opacity"
                        >
                          <Avatar className="h-8 w-8 border border-border/60 shrink-0">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                              {getInitials(clientName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <span className="font-medium text-xs text-foreground group-hover/client:text-primary transition-colors truncate">
                              {clientName}
                            </span>
                            {est.client?.ruc && (
                              <span className="text-[11px] font-mono text-muted-foreground/80">
                                {est.client.ruc}
                              </span>
                            )}
                          </div>
                        </Link>
                      </TableCell>

                      {/* Ubicación */}
                      <TableCell className="text-xs text-muted-foreground py-3.5 max-w-[220px]">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-primary/70 shrink-0 mt-0.5" />
                          <span className="line-clamp-2 leading-relaxed" title={addressText}>
                            {addressText}
                          </span>
                        </div>
                      </TableCell>

                      {/* Geocerca (hidden en móvil) */}
                      <TableCell className="hidden md:table-cell py-3.5">
                        {est.geofenceRadiusMeters && est.geofenceRadiusMeters > 0 ? (
                          <Badge
                            variant="outline"
                            className="inline-flex items-center gap-1.5 py-0.5 px-2 text-xs font-medium border-primary/20 bg-primary/5 text-primary"
                          >
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
                            </span>
                            <span>{est.geofenceRadiusMeters} m</span>
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground/60 italic">Sin geocerca</span>
                        )}
                      </TableCell>

                      {/* Contacto (hidden en pantallas medianas/móviles) */}
                      <TableCell className="hidden lg:table-cell text-xs text-muted-foreground py-3.5">
                        <div className="flex flex-col gap-0.5">
                          {est.phone && (
                            <div className="flex items-center gap-1.5 text-foreground/80">
                              <Phone className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                              <span className="truncate">{est.phone}</span>
                            </div>
                          )}
                          {est.email && (
                            <div className="flex items-center gap-1.5">
                              <Mail className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                              <span className="truncate max-w-[150px]">{est.email}</span>
                            </div>
                          )}
                          {!est.phone && !est.email && (
                            <span className="text-muted-foreground/50">-</span>
                          )}
                        </div>
                      </TableCell>

                      {/* Acciones */}
                      <TableCell className="text-right pr-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/clientes/${est.clientId}/establecimientos/${est.id}`}
                            title="Ver detalle de sede"
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>

                          <Link
                            href={`/clientes/${est.clientId}`}
                            title="Ver ficha del cliente"
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Paginación */}
        {filtered.length > 0 && (
          <TablePagination
            page={page}
            total={filtered.length}
            limit={limit}
            onPageChange={setPage}
            entityName="establecimientos"
          />
        )}
      </div>
  );
}
