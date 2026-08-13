import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEstablishmentById } from "../../../_actions/get-establishment";
import { getClientById } from "../../../_actions/get-client";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { ContractList } from "../../../_components/ContractList";
import { StaffAssignmentList } from "../../../_components/StaffAssignmentList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Building } from "lucide-react";
import { ClientType } from "@/@core";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Detalle de Sede | Clientes | Vyma Admin",
};

interface PageProps {
  params: Promise<{ id: string; estId: string }>;
}

export default async function DetalleSedePage({ params }: PageProps) {
  const { id, estId } = await params;

  const [client, est] = await Promise.all([getClientById(id), getEstablishmentById(id, estId)]);

  if (!client || !est) {
    notFound();
  }

  const clientName =
    client.clientType === ClientType.PERSONA_FISICA
      ? `${client.firstName} ${client.lastName}`
      : client.fantasyName || client.businessName;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <BreadcrumbSetter
        items={[
          { title: "Clientes", url: "/clientes" },
          { title: clientName, url: `/clientes/${id}` },
          { title: "Sedes" },
          { title: est.name },
        ]}
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <MapPin className="h-5 w-5" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              {est.name}
              {est.isHeadquarters && (
                <Badge
                  variant="outline"
                  className="text-xs uppercase bg-primary/5 text-primary border-primary/20"
                >
                  Sede Central
                </Badge>
              )}
            </h1>
          </div>
          <p className="text-muted-foreground flex items-center gap-2">
            <Building className="h-4 w-4" />
            Pertenece a: <span className="font-medium text-foreground">{clientName}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Info lateral */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Información de Sede</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  Dirección
                </p>
                <p className="text-sm font-medium">{est.address || "No especificada"}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                    Teléfono
                  </p>
                  <p className="text-sm">{est.phone || "-"}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                    Email
                  </p>
                  <p className="text-sm break-all">{est.email || "-"}</p>
                </div>
              </div>

              {(est.latitude || est.cadastralAccount) && (
                <div className="pt-4 border-t border-border/40 mt-4">
                  <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                    Datos Adicionales
                  </h4>
                  <div className="space-y-2 text-sm">
                    {est.latitude && est.longitude && (
                      <p>
                        <span className="text-muted-foreground mr-2">Geocerca:</span> {est.latitude}
                        , {est.longitude} ({est.geofenceRadiusMeters}m)
                      </p>
                    )}
                    {est.cadastralAccount && (
                      <p>
                        <span className="text-muted-foreground mr-2">Cta. Cte.:</span>{" "}
                        {est.cadastralAccount}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Listas Principales */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm">
            <CardContent className="pt-6">
              <ContractList clientId={id} establishmentId={estId} />
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="pt-6">
              <StaffAssignmentList clientId={id} establishmentId={estId} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
