/**
 * _types/index.ts
 *
 * Definiciones de tipos locales, re-exportación de contratos globales y esquemas Zod
 * para el módulo de Configuración Patronal y Parámetros del Tenant (Empresa).
 */

// 1. Re-exportación de Esquemas Zod y Tipos de Formulario inferidos
export * from "../_schemas";

// 2. Re-exportación de utilidades de vigencia
export type {
  DocumentExpiryStatus,
  DocumentExpiryInfo,
  ExpiryCalculationOptions,
} from "../_lib/document-expiry";

// 3. Re-exportación de Tipos de Dominio y Contratos de Swagger desde @core
export type {
  CompanyType,
  PersonType,
  IdentityDocumentType,
  Gender,
  MaritalStatus,
  IpsRiskCategory,
  PayrollParameterType,
  ParameterValueType,
  TipoValorParametro,
  LegalDocumentType,
  LegalProfile,
  CreateLegalProfileDto,
  UpdateLegalProfileDto,
  LegalRepresentative,
  CreateLegalRepresentativeDto,
  UpdateLegalRepresentativeDto,
  EmployerRegistration,
  CreateEmployerRegistrationDto,
  UpdateEmployerRegistrationDto,
  PayrollParameter,
  CreatePayrollParameterDto,
  PayrollParameterQueryParams,
  CurrentPayrollParameterQueryParams,
  PaginatedPayrollParametersResponse,
  LegalDocument,
  CreateLegalDocumentDto,
  UpdateLegalDocumentDto,
  ActionResult,
  ActionSuccess,
  ActionError,
} from "@/@core";

// 4. Tipos específicos de UI / Estado del Módulo
export type EmpresaTab =
  | "perfil"
  | "representantes"
  | "registro"
  | "parametros"
  | "documentos";

export interface PayrollParameterFilters {
  parameterType?: import("@/@core").PayrollParameterType;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface EmpresaModuleInitialData {
  legalProfile: import("@/@core").LegalProfile | null;
  employerRegistration: import("@/@core").EmployerRegistration | null;
  representatives: import("@/@core").LegalRepresentative[];
  legalDocuments: import("@/@core").LegalDocument[];
  payrollParameters: import("@/@core").PaginatedPayrollParametersResponse;
  activeModule: boolean;
}
