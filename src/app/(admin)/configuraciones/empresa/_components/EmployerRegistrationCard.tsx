"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Edit2, Plus, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SectionCard,
  PropertyList,
  PropertyItem,
  StatusBadge,
  EntityEmptyState,
  EntityDialog,
} from "./shared";
import { EmployerRegistrationForm } from "./EmployerRegistrationForm";
import {
  formatRiskCategory,
  RISK_CATEGORY_BADGE_VARIANTS,
} from "../_lib/employer-formatters";
import type { EmployerRegistration } from "../_types";

export interface EmployerRegistrationCardProps {
  initialRegistration: EmployerRegistration | null;
}

export const EmployerRegistrationCard: React.FC<EmployerRegistrationCardProps> = ({
  initialRegistration,
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const router = useRouter();

  const handleSuccess = () => {
    setDialogOpen(false);
    router.refresh();
  };

  const hasData =
    Boolean(initialRegistration?.ipsEmployerNumber) ||
    Boolean(initialRegistration?.mtessReopNumber) ||
    Boolean(initialRegistration?.riskCategory);

  if (!hasData) {
    return (
      <>
        <SectionCard
          icon={<ShieldCheck className="w-5 h-5" />}
          title="Registro Patronal (IPS y MTESS)"
          description="Identificadores laborales oficiales ante el Instituto de Previsión Social y el Ministerio de Trabajo."
        >
          <EntityEmptyState
            variant="onboarding"
            icon={<Building className="w-6 h-6" />}
            title="Sin registro patronal configurado"
            description="Configura los números de patronal IPS y REOP del MTESS para posibilitar la generación de planillas y liquidaciones de nómina conforme a la legislación paraguaya."
            action={
              <Button onClick={() => setDialogOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                <span>Completar registro patronal</span>
              </Button>
            }
          />
        </SectionCard>

        <EntityDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Configurar Registro Patronal"
          description="Ingresa los identificadores de IPS y MTESS para tu empresa."
          icon={<ShieldCheck className="w-5 h-5" />}
          maxWidth="lg"
        >
          <EmployerRegistrationForm
            initialRegistration={null}
            onSuccess={handleSuccess}
            onCancel={() => setDialogOpen(false)}
          />
        </EntityDialog>
      </>
    );
  }

  const riskCategory = initialRegistration?.riskCategory;
  const riskBadgeVariant = riskCategory
    ? RISK_CATEGORY_BADGE_VARIANTS[riskCategory]
    : "neutral";

  return (
    <>
      <SectionCard
        icon={<ShieldCheck className="w-5 h-5" />}
        title="Registro Patronal (IPS y MTESS)"
        description="Identificadores laborales oficiales ante el Instituto de Previsión Social y el Ministerio de Trabajo."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDialogOpen(true)}
            className="gap-2 border-border/80 hover:bg-accent"
          >
            <Edit2 className="w-4 h-4" />
            <span>Editar datos</span>
          </Button>
        }
      >
        <div className="space-y-6">
          <PropertyList columns={3}>
            <PropertyItem
              label="N° Patronal IPS"
              value={initialRegistration?.ipsEmployerNumber}
              mono
              copyable
            />
            <PropertyItem
              label="N° REOP (MTESS)"
              value={initialRegistration?.mtessReopNumber}
              mono
              copyable
            />
            <PropertyItem
              label="Categoría de Riesgo IPS"
              value={formatRiskCategory(riskCategory)}
              badge={
                riskCategory ? (
                  <StatusBadge
                    status={riskBadgeVariant}
                    label={riskCategory}
                    showDot
                  />
                ) : null
              }
            />
          </PropertyList>
        </div>
      </SectionCard>

      <EntityDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Editar Registro Patronal"
        description="Actualiza los números patronales y el nivel de riesgo laboral."
        icon={<ShieldCheck className="w-5 h-5" />}
        maxWidth="lg"
      >
        <EmployerRegistrationForm
          initialRegistration={initialRegistration}
          onSuccess={handleSuccess}
          onCancel={() => setDialogOpen(false)}
        />
      </EntityDialog>
    </>
  );
};
