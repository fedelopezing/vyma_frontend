import type { PaginatedResponse } from "./api-response.types";
import type { AddressDto } from "./places.types";
import type { Position } from "./positions.types";

export enum StaffStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  ON_LEAVE = "ON_LEAVE",
  TERMINATED = "TERMINATED",
}

export enum ContractType {
  FULL_TIME = "FULL_TIME",
  PART_TIME = "PART_TIME",
  CASUAL = "CASUAL",
  CONTRACTOR = "CONTRACTOR",
}

export enum PaymentType {
  MONTHLY = "MONTHLY",
  HOURLY = "HOURLY",
  BIWEEKLY = "BIWEEKLY",
}

export enum StaffGender {
  MALE = "MALE",
  FEMALE = "FEMALE",
  OTHER = "OTHER",
}

export interface StaffDocument {
  title: string;
  url: string;
  category: string;
}

export interface StaffMember {
  id: number;
  uuid: string;
  companyId: number;
  userId: number | null;
  // Datos personales
  firstName: string;
  lastName: string;
  nationalId: string;
  phone: string | null;
  email: string | null;
  address: AddressDto | null;
  gender: StaffGender;
  birthDate: string | null;
  // Datos laborales
  position?: Position | string | null;
  positionId?: number | null;
  contractType: ContractType;
  status: StaffStatus;
  hireDate: string;
  terminationDate: string | null;
  assignedLocation: string | null;
  // Parámetros salariales
  baseSalary: number;
  paymentType: PaymentType;
  hourlyRate: number | null;
  hasIpsCoverage: boolean;
  bankName: string | null;
  bankAccountNumber: string | null;
  // Documentos
  documentUrls: StaffDocument[] | null;
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export type PaginatedStaffResponse = PaginatedResponse<StaffMember>;

export interface StaffQueryParams {
  page?: number;
  limit?: number;
  companyId?: number;
  search?: string;
  status?: StaffStatus;
  positionId?: number;
  position?: string;
  assignedLocation?: string;
}
