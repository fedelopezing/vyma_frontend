"use client";

import Link from "next/link";
import {
  Sparkles,
  Pencil,
  ArrowLeft,
  Clock,
  Banknote,
  Calendar,
  FileCheck2,
  Trash2,
  Users,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib";
import { ServiceStatusBadge } from "./ServiceStatusBadge";
import { DeleteServiceDialog } from "./DeleteServiceDialog";
import type { Service } from "@/@core";

interface ServiceDetailCardProps {
  service: Service;
}

export function ServiceDetailCard({ service }: ServiceDetailCardProps) {
  const hours = Math.floor(service.durationMinutes / 60);
  const remainingMins = service.durationMinutes % 60;
  const durationText =
    hours > 0
      ? `${hours}h ${remainingMins > 0 ? `${remainingMins}m` : ""}`
      : `${service.durationMinutes} min`;

  return (
    <div className="space-y-6">
      {/* ── CARD 1: Ficha Principal (Identidad + Acciones) ── */}
      <Card className="border-border/60 shadow-xs overflow-hidden">
        <div className="h-2.5 bg-gradient-to-r from-primary/80 via-primary to-teal-500/80" />
        <CardContent className="p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4 min-w-0 flex-1">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                <Sparkles className="h-7 w-7" />
              </div>

              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center flex-wrap gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground break-words min-w-0">
                    {service.name}
                  </h1>
                  <ServiceStatusBadge isActive={service.isActive} />
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground pt-0.5">
                  <div className="flex gap-1.5 items-center">
                    <span className="text-muted-foreground/70">ID:</span>
                    <code className="font-mono text-foreground bg-muted/50 px-1.5 py-0.5 rounded">
                      {service.id}
                    </code>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                    <span>Creado:</span>
                    <span className="font-medium text-foreground">
                      {formatDate(service.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Barra de Acciones */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link href="/configuraciones/servicios">
                <Button variant="outline" size="sm" className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Volver
                </Button>
              </Link>
              <Link href={`/configuraciones/servicios/${service.id}/editar`}>
                <Button size="sm" className="gap-2">
                  <Pencil className="h-4 w-4" />
                  Editar
                </Button>
              </Link>
              <DeleteServiceDialog
                serviceId={service.id}
                serviceName={service.name}
                trigger={
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50 gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Eliminar
                  </Button>
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── CARD 2: Métricas Rápidas ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Precio Base */}
        <Card className="border-border/50 bg-card/60">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-xs flex items-center gap-1.5">
              <Banknote className="h-3.5 w-3.5 text-primary" />
              Precio
            </CardDescription>
            <CardTitle className="text-xl font-bold font-mono">
              {formatCurrency(service.price, "PYG")}
            </CardTitle>
          </CardHeader>
        </Card>

        {/* Duración */}
        <Card className="border-border/50 bg-card/60">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-xs flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary" />
              Duración
            </CardDescription>
            <CardTitle className="text-xl font-bold font-mono">{durationText}</CardTitle>
          </CardHeader>
        </Card>

        {/* Estado Operativo */}
        <Card className="border-border/50 bg-card/60">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-xs flex items-center gap-1.5">
              <FileCheck2 className="h-3.5 w-3.5 text-primary" />
              Estado
            </CardDescription>
            <CardTitle className="text-xl font-bold">
              {service.isActive ? "Habilitado" : "Desactivado"}
            </CardTitle>
          </CardHeader>
        </Card>

        {/* Registro en el Sistema */}
        <Card className="border-border/50 bg-card/60">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-xs flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              Última actualización
            </CardDescription>
            <CardTitle className="text-xl font-bold font-mono">
              {formatDate(service.updatedAt)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* ── CARD 3: Descripción Detallada ── */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-primary" />
            Descripción
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl bg-muted/40 p-5 border border-border/40 text-foreground leading-relaxed text-sm whitespace-pre-wrap">
            {service.description || "Sin descripción detallada."}
          </div>
        </CardContent>
      </Card>

      {/* ── CARD 4: Puestos Requeridos ── */}
      {service.requiredPositionIds && service.requiredPositionIds.length > 0 && (
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Puestos Requeridos para la Cuadrilla
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-3">
              Solo colaboradores con los siguientes puestos serán elegibles al asignar cuadrilla
              para reservas de este servicio.
            </p>
            <div className="flex flex-wrap gap-2">
              {service.requiredPositionIds.map((posId) => (
                <span
                  key={posId}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                >
                  <Users className="h-3 w-3" />
                  Puesto #{posId}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
