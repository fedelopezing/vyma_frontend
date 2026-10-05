"use client";

import React, { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { LegalProfileForm } from "./LegalProfileForm";
import { RepresentativesList } from "./RepresentativesList";
import { EmployerRegistrationForm } from "./EmployerRegistrationForm";
import { PayrollParametersTable } from "./PayrollParametersTable";
import { LegalDocumentsTable } from "./LegalDocumentsTable";
import { ExpiryAlertBanner } from "./ExpiryAlertBanner";
import type { EmpresaModuleInitialData, EmpresaTab } from "../_types";
import {
  Building2,
  Users,
  ShieldCheck,
  Sliders,
  FileText,
} from "lucide-react";

interface EmpresaTabsProps {
  initialData: EmpresaModuleInitialData;
}

export const EmpresaTabs: React.FC<EmpresaTabsProps> = ({ initialData }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const currentTab = (searchParams.get("tab") as EmpresaTab) || "perfil";

  const handleTabChange = (val: string) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", val);
      router.replace(`?${params.toString()}`, { scroll: false });
    });
  };

  return (
    <div className="space-y-6">
      {/* Banner de alerta de vencimiento en documentos */}
      <ExpiryAlertBanner documents={initialData.legalDocuments} />

      <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full h-auto p-1 bg-muted/60 border border-border/50 rounded-lg">
          <TabsTrigger
            value="perfil"
            className="flex items-center gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-xs text-xs sm:text-sm font-medium transition-all"
          >
            <Building2 className="w-4 h-4 shrink-0" />
            <span>Perfil Legal</span>
          </TabsTrigger>

          <TabsTrigger
            value="representantes"
            className="flex items-center gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-xs text-xs sm:text-sm font-medium transition-all"
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>Representantes</span>
            {initialData.representatives.length > 0 && (
              <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground font-semibold">
                {initialData.representatives.length}
              </span>
            )}
          </TabsTrigger>

          <TabsTrigger
            value="registro"
            className="flex items-center gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-xs text-xs sm:text-sm font-medium transition-all"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Reg. Patronal</span>
          </TabsTrigger>

          <TabsTrigger
            value="parametros"
            className="flex items-center gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-xs text-xs sm:text-sm font-medium transition-all"
          >
            <Sliders className="w-4 h-4 shrink-0" />
            <span>Parámetros</span>
          </TabsTrigger>

          <TabsTrigger
            value="documentos"
            className="flex items-center gap-2 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-xs text-xs sm:text-sm font-medium transition-all"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>Documentos</span>
            {initialData.legalDocuments.length > 0 && (
              <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground font-semibold">
                {initialData.legalDocuments.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <div className="mt-6">
          <TabsContent value="perfil" className="focus-visible:outline-none focus-visible:ring-0">
            <LegalProfileForm initialProfile={initialData.legalProfile} />
          </TabsContent>

          <TabsContent value="representantes" className="focus-visible:outline-none focus-visible:ring-0">
            <RepresentativesList initialRepresentatives={initialData.representatives} />
          </TabsContent>

          <TabsContent value="registro" className="focus-visible:outline-none focus-visible:ring-0">
            <EmployerRegistrationForm initialRegistration={initialData.employerRegistration} />
          </TabsContent>

          <TabsContent value="parametros" className="focus-visible:outline-none focus-visible:ring-0">
            <PayrollParametersTable initialParameters={initialData.payrollParameters} />
          </TabsContent>

          <TabsContent value="documentos" className="focus-visible:outline-none focus-visible:ring-0">
            <LegalDocumentsTable initialDocuments={initialData.legalDocuments} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};
