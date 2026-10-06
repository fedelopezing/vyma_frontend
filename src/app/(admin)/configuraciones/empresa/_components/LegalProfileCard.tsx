"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Edit2, Plus, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SectionCard,
  PropertyList,
  PropertyItem,
  StatusBadge,
  EntityEmptyState,
  EntityDialog,
} from "./shared";
import { LegalProfileForm } from "./LegalProfileForm";
import type { LegalProfile } from "../_types";

export interface LegalProfileCardProps {
  initialProfile: LegalProfile | null;
}

export const LegalProfileCard: React.FC<LegalProfileCardProps> = ({
  initialProfile,
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const router = useRouter();

  const handleSuccess = () => {
    setDialogOpen(false);
    router.refresh();
  };

  if (!initialProfile) {
    return (
      <>
        <SectionCard
          icon={<Building2 className="w-5 h-5" />}
          title="Ficha Fiscal y Perfil Legal"
          description="Identidad jurídica y tributaria oficial de la empresa."
        >
          <EntityEmptyState
            variant="onboarding"
            icon={<Landmark className="w-6 h-6" />}
            title="Sin perfil legal registrado"
            description="Completa la identidad legal de tu empresa para habilitar la timbración de facturas, liquidación impositiva y cálculos fiscales oficiales."
            action={
              <Button onClick={() => setDialogOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                <span>Completar ficha legal</span>
              </Button>
            }
          />
        </SectionCard>

        <EntityDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Registrar Perfil Legal"
          description="Ingresa los datos fiscales y catastrales de la empresa."
          icon={<Building2 className="w-5 h-5" />}
          maxWidth="xl"
        >
          <LegalProfileForm
            initialProfile={null}
            onSuccess={handleSuccess}
            onCancel={() => setDialogOpen(false)}
          />
        </EntityDialog>
      </>
    );
  }

  const isJuridica = initialProfile.companyType === "JURIDICA";

  return (
    <>
      <SectionCard
        icon={<Building2 className="w-5 h-5" />}
        title="Ficha Fiscal y Perfil Legal"
        description="Identidad jurídica y tributaria oficial de la empresa."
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
          {/* Header de la ficha */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-border/40">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  {initialProfile.legalName}
                </h2>
                <StatusBadge
                  status="neutral"
                  label={isJuridica ? "Persona Jurídica" : "Persona Física"}
                />
              </div>
              {initialProfile.tradeName && (
                <p className="text-sm text-muted-foreground mt-0.5">
                  Nombre comercial: <span className="font-medium text-foreground">{initialProfile.tradeName}</span>
                </p>
              )}
            </div>
          </div>

          {/* Lista de propiedades */}
          <PropertyList columns={3}>
            <PropertyItem
              label="RUC / Identificación Fiscal"
              value={initialProfile.taxId}
              mono
              copyable
            />
            <PropertyItem
              label="País de Residencia Fiscal"
              value={initialProfile.country ? `${initialProfile.country} · Paraguay` : "PY"}
            />
            <PropertyItem
              label="Cuenta Catastral"
              value={initialProfile.cadastralAccount}
              mono
            />
            <PropertyItem
              label="N° de Padrón o Finca"
              value={initialProfile.propertyNumber}
              mono
            />
          </PropertyList>
        </div>
      </SectionCard>

      <EntityDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Editar Perfil Legal"
        description="Actualiza la razón social, RUC y datos catastrales de la organización."
        icon={<Building2 className="w-5 h-5" />}
        maxWidth="xl"
      >
        <LegalProfileForm
          initialProfile={initialProfile}
          onSuccess={handleSuccess}
          onCancel={() => setDialogOpen(false)}
        />
      </EntityDialog>
    </>
  );
};
