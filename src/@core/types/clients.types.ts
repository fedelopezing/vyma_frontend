import type { PaginatedResponse } from "./api-response.types";
import type { AddressDto } from "./places.types";

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum ClientType {
  PERSONA_FISICA = "PERSONA_FISICA",
  PERSONA_JURIDICA = "PERSONA_JURIDICA",
}

export enum TaxCondition {
  IVA_10 = "IVA_10",
  IVA_5 = "IVA_5",
  EXENTO = "EXENTO",
}

export enum BusinessForm {
  // Persona Física
  EIRL = "EIRL",
  CONDOMINIO = "CONDOMINIO",
  SUCESION = "SUCESION",
  // Persona Jurídica
  SA = "SA",
  SRL = "SRL",
  SUCURSAL_EXT = "SUCURSAL_EXT",
  SIMPLE = "SIMPLE",
}

export enum RepresentativeRole {
  PROPIETARIO = "PROPIETARIO",
  GERENTE = "GERENTE",
  SOCIO = "SOCIO",
  APODERADO = "APODERADO",
}

export enum DocumentType {
  CEDULA_PY = "CEDULA_PY",
  PASAPORTE = "PASAPORTE",
  RUC = "RUC",
}

export enum ClientContractType {
  ABONO_FIJO = "ABONO_FIJO",
  BOLSA_HORAS = "BOLSA_HORAS",
  EVENTO_ADICIONAL = "EVENTO_ADICIONAL",
}

export enum ContractStatus {
  ACTIVO = "ACTIVO",
  VENCIDO = "VENCIDO",
  RENOVANDO = "RENOVANDO",
  CANCELADO = "CANCELADO",
}

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface ClientRepresentative {
  id: string;
  clientId: string;
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  nationality: string | null;
  gender: string | null;
  maritalStatus: string | null;
  role: RepresentativeRole;
  profession: string | null;
  professionalRegistrationNumber: string | null;
  roleStartDate: string | null;
  roleEndDate: string | null;
  sharesCount: number | null;
  shareValue: number | null;
  totalSharesValue: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccessSchedule {
  day: string;
  from: string;
  to: string;
}

export interface Establishment {
  id: string;
  clientId: string;
  name: string;
  isHeadquarters: boolean;
  cadastralAccount: string | null;
  padronNumber: string | null;
  estateFincaNumber: string | null;
  phone: string | null;
  email: string | null;
  address: AddressDto | null;
  locationReference: string | null;
  // Geocerca
  latitude?: number | null;
  longitude?: number | null;
  geofenceRadiusMeters: number | null;
  // Metadatos operativos (Fase 2)
  accessSchedules: AccessSchedule[] | null;
  requiredPpe: string[] | null;
  createdAt: string;
  updatedAt: string;
  // Relación con cliente (cuando se consulta globalmente)
  client?: Client | ClientSummaryDto;
}

export interface ClientSummaryDto {
  id: string;
  businessName: string;
  ruc: string;
  fantasyName?: string | null;
  clientType?: ClientType;
  firstName?: string | null;
  lastName?: string | null;
}

export interface AssignStaffDto {
  staffMemberId: number;
  startDate: string;
}

export interface ClientContract {
  id: string;
  establishmentId: string;
  contractType: ClientContractType;
  status: ContractStatus;
  monthlyAmount: number;
  currency: string;
  hoursBundleTotal: number | null;
  hourlyRate: number | null;
  startDate: string;
  endDate: string | null;
  notes: string | null;
  fileUrl?: string | null;
  fileName?: string | null;
  fileSizeBytes?: number | null;
  serviceId?: number | null;
  service?: {
    id: number;
    name: string;
    price: number;
    durationMinutes?: number;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface StaffAssignment {
  id: string;
  staffMemberId: number;
  establishmentId: string;
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
  staffMember?: {
    id: number;
    firstName: string;
    lastName: string;
    position: string;
    nationalId: string;
  };
}

export interface Client {
  id: string;
  companyId: number;
  clientType: ClientType;
  ruc: string;
  businessName: string;
  fantasyName: string | null;
  taxCondition: TaxCondition;
  businessForm: BusinessForm | null;
  // Solo Persona Física
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  // Contacto
  emailPrimary: string | null;
  emailSecondary: string | null;
  phone: string | null;
  // Domicilio Fiscal
  fiscalAddress: AddressDto | null;
  // Relaciones (opcionales, dependen del endpoint)
  representatives?: ClientRepresentative[];
  establishments?: Establishment[];
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export type PaginatedClientsResponse = PaginatedResponse<Client>;

export interface ClientQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  clientType?: ClientType;
  type?: ClientType;
  ruc?: string;
  fantasyName?: string;
  isActive?: boolean;
}
