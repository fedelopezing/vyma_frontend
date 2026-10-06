/**
 * tenant-config.types.ts
 *
 * Tipos globales para el módulo de Configuración Patronal y Parámetros del Tenant.
 * Fuente de verdad: Swagger /api/v1/tenant-config/* (http://localhost:3100/api/v1/docs#/Tenant%20Config)
 * Sincronizado: 2026-10-05
 *
 * NOTA: el Swagger real usa nombres en INGLÉS (companyType, legalName, taxId...),
 * que difieren del PRD/RFC-028 backend (tipoEmpresa, razonSocial, ruc...). Manda el Swagger.
 */

// ─── Enums ───────────────────────────────────────────────────────────────────

export type CompanyType = "FISICA" | "JURIDICA";
export type PersonType = "FISICA" | "JURIDICA";
export type IdentityDocumentType = "CI" | "PASAPORTE";
export type Gender = "M" | "F" | "NO_BINARIO";
export type MaritalStatus =
  | "SOLTERO"
  | "CASADO"
  | "DIVORCIADO"
  | "VIUDO"
  | "UNION_DE_HECHO";
export type IpsRiskCategory = "MINIMO" | "BAJO" | "MEDIO" | "ALTO" | "MUY_ALTO";
export type PayrollParameterType =
  | "SMLV"
  | "TASA_IPS_OBRERO"
  | "TASA_IPS_PATRONAL"
  | "LIMITE_HORAS_DIURNA"
  | "LIMITE_HORAS_NOCTURNA"
  | "LIMITE_HORAS_MIXTA";
export type ParameterValueType = "CURRENCY" | "PERCENTAGE" | "HOURS" | "DAYS";
export type TipoValorParametro = ParameterValueType;
export const PARAMETER_VALUE_TYPES = [
  "CURRENCY",
  "PERCENTAGE",
  "HOURS",
  "DAYS",
] as const;
export type LegalDocumentType =
  | "CEDULA_TRIBUTARIA"
  | "CONSTANCIA_SET"
  | "DECLARACION_RENTA_101";

// ─── Legal Profile (1-a-1) ───────────────────────────────────────────────────

/** Espejo de LegalProfileResponseDto */
export interface LegalProfile {
  id: string;
  companyId: number;
  companyType: CompanyType;
  legalName: string;
  tradeName: string | null;
  taxId: string; // RUC "XXXXXXXX-D"
  country: string; // ISO alpha-2
  cadastralAccount: string | null;
  propertyNumber: string | null;
  createdAt: string;
  updatedAt: string;
}

/** POST /tenant-config/legal-profile — espejo de CreateLegalProfileDto */
export interface CreateLegalProfileDto {
  companyType: CompanyType;
  legalName: string; // max 200
  tradeName?: string; // max 200
  taxId: string; // formato XXXXXXXX-D
  country?: string; // default "PY"
  cadastralAccount?: string;
  propertyNumber?: string;
}

/** PUT /tenant-config/legal-profile — todos opcionales (verificar en Swagger) */
export type UpdateLegalProfileDto = Partial<CreateLegalProfileDto>;

// ─── Legal Representatives (1-a-N) ───────────────────────────────────────────

/** Espejo de LegalRepresentativeResponseDto */
export interface LegalRepresentative {
  id: string;
  companyId: number;
  personType: PersonType;
  documentType: IdentityDocumentType;
  documentNumber: string;
  firstNames: string;
  lastNames: string;
  nationality: string | null;
  gender: Gender | null;
  maritalStatus: MaritalStatus | null;
  profession: string | null;
  email: string | null;
  phone: string | null;
  powerStartDate: string; // YYYY-MM-DD
  powerEndDate: string | null; // null = indefinido
  isVigente: boolean; // calculado por backend
  createdAt: string;
  updatedAt: string;
}

/** POST /tenant-config/legal-representatives */
export interface CreateLegalRepresentativeDto {
  personType: PersonType;
  documentType: IdentityDocumentType;
  documentNumber: string; // max 50
  firstNames: string; // max 100
  lastNames: string; // max 100
  nationality?: string; // max 3
  gender?: Gender;
  maritalStatus?: MaritalStatus;
  profession?: string; // max 100
  email?: string; // max 200
  phone?: string; // max 20
  powerStartDate: string;
  powerEndDate?: string;
}

/** PUT /tenant-config/legal-representatives/:id */
export type UpdateLegalRepresentativeDto = Partial<CreateLegalRepresentativeDto>;

// ─── Employer Registration / Registro Patronal (1-a-1) ──────────────────────

/** Espejo de EmployerRegistrationResponseDto (ruta oficial: /employer-registrations) */
export interface EmployerRegistration {
  id: string;
  companyId: number;
  ipsEmployerNumber: string | null;
  mtessReopNumber: string | null;
  riskCategory: IpsRiskCategory | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployerRegistrationDto {
  ipsEmployerNumber?: string; // max 50
  mtessReopNumber?: string; // max 50
  riskCategory?: IpsRiskCategory;
}

export type UpdateEmployerRegistrationDto = Partial<CreateEmployerRegistrationDto>;

// ─── Payroll Parameters (effective dating, inmutables) ──────────────────────

/** Espejo de PayrollParameterResponseDto */
export interface PayrollParameter {
  id: string;
  companyId: number;
  parameterType: PayrollParameterType;
  value: number;
  valueType?: ParameterValueType;
  currency: string;
  effectiveDate: string; // YYYY-MM-DD
  description: string | null;
  createdAt: string;
}

/** POST /tenant-config/payroll-parameters */
export interface CreatePayrollParameterDto {
  parameterType: PayrollParameterType;
  value: number; // >= 0
  valueType?: ParameterValueType; // default "CURRENCY"
  currency?: string; // default "PYG"
  effectiveDate: string; // no puede ser pasada
  description?: string;
}

/** GET /tenant-config/payroll-parameters */
export interface PayrollParameterQueryParams {
  parameterType?: PayrollParameterType;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number; // max 100
}

/** GET /tenant-config/payroll-parameters/current */
export interface CurrentPayrollParameterQueryParams {
  tipo?: PayrollParameterType;
  asOf?: string;
  type?: PayrollParameterType;
  targetDate?: string;
}

/** Respuesta plana de GET /tenant-config/payroll-parameters */
export interface PaginatedPayrollParametersResponse {
  data: PayrollParameter[];
  total: number;
  page: number;
  limit: number;
}

// ─── Legal Documents ─────────────────────────────────────────────────────────

/** Espejo de LegalDocumentResponseDto */
export interface LegalDocument {
  id: string;
  companyId: number;
  documentType: LegalDocumentType;
  referenceNumber: string | null;
  issueDate: string | null;
  expiryDate: string; // "9999-12-31" para locked
  isExpiryLocked: boolean;
  notes: string | null;
  fileUrl: string | null;
  fileName: string | null;
  fileSizeBytes: number | null;
  mimeType: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLegalDocumentDto {
  documentType: LegalDocumentType;
  referenceNumber?: string; // max 100
  issueDate?: string; // obligatoria para DECLARACION_RENTA_101
  expiryDate?: string; // ignorada/rechazada si locked o Form 101
  notes?: string;
  file?: File | Blob;
}

/** PATCH /tenant-config/legal-documents/:id */
export interface UpdateLegalDocumentDto {
  referenceNumber?: string;
  issueDate?: string;
  expiryDate?: string; // 422 si isExpiryLocked
  notes?: string;
  file?: File | Blob;
  removeFile?: boolean;
}
