import type { Metadata } from "next";
import { Suspense } from "react";
import { BreadcrumbSetter } from "@/components/sidebar/breadcrumb-setter";
import { EmpresaTabs, ModuleDisabledState } from "./_components";
import EmpresaLoading from "./loading";
import {
  getLegalProfile,
  getEmployerRegistration,
  getRepresentatives,
  getLegalDocuments,
  getPayrollParameters,
} from "./_actions";
import type { EmpresaModuleInitialData } from "./_types";

export const metadata: Metadata = {
  title: "Configuración de la Empresa | Vyma Admin",
  description:
    "Ficha legal, registro patronal MTESS/IPS, representantes autorizados, vigencias salariales y comprobantes oficiales.",
};

export default async function EmpresaPage() {
  const [
    legalProfileRes,
    employerRegRes,
    repsRes,
    docsRes,
    payrollParamsRes,
  ] = await Promise.all([
    getLegalProfile(),
    getEmployerRegistration(),
    getRepresentatives(),
    getLegalDocuments(),
    getPayrollParameters({ page: 1, limit: 10 }),
  ]);

  const isModuleForbidden = [
    legalProfileRes,
    employerRegRes,
    repsRes,
    docsRes,
    payrollParamsRes,
  ].some(
    (res) =>
      !res.success &&
      (res.error?.toLowerCase().includes("payroll") ||
        res.error?.toLowerCase().includes("forbidden")),
  );

  if (isModuleForbidden) {
    return (
      <div className="p-6 md:p-8 space-y-6">
        <BreadcrumbSetter
          items={[
            { title: "Configuraciones" },
            { title: "Datos de la Empresa", url: "/configuraciones/empresa" },
          ]}
        />
        <ModuleDisabledState moduleName="Configuración de la Empresa y Nómina" />
      </div>
    );
  }

  const initialData: EmpresaModuleInitialData = {
    legalProfile: legalProfileRes.success ? legalProfileRes.data : null,
    employerRegistration: employerRegRes.success ? employerRegRes.data : null,
    representatives: repsRes.success ? repsRes.data : [],
    legalDocuments: docsRes.success ? docsRes.data : [],
    payrollParameters: payrollParamsRes.success
      ? payrollParamsRes.data
      : { data: [], total: 0, page: 1, limit: 10 },
    activeModule: true,
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <BreadcrumbSetter
        items={[
          { title: "Configuraciones" },
          { title: "Datos de la Empresa", url: "/configuraciones/empresa" },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Configuración de la Empresa
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ficha fiscal, registro patronal MTESS/IPS, representantes autorizados, parámetros de nómina y comprobantes oficiales.
        </p>
      </div>

      <Suspense fallback={<EmpresaLoading />}>
        <EmpresaTabs initialData={initialData} />
      </Suspense>
    </div>
  );
}
