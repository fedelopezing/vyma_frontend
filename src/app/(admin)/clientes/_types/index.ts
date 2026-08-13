import { z } from "zod";
import {
  ClientType,
  TaxCondition,
  BusinessForm,
  RepresentativeRole,
  DocumentType,
  ClientContractType,
  ContractStatus,
} from "@/@core";

// ─── Client Schema ────────────────────────────────────────────────────────────

export const ClientSchema = z
  .object({
    clientType: z.nativeEnum(ClientType),
    ruc: z
      .string()
      .min(5, "RUC inválido")
      .max(20, "RUC no puede exceder 20 caracteres")
      .regex(/^[\d-]+$/, "El RUC solo debe contener números y guiones"),
    businessName: z.string().min(2, "Razón social requerida").max(200),
    fantasyName: z.string().max(200).nullable().optional(),
    taxCondition: z.nativeEnum(TaxCondition).default(TaxCondition.IVA_10),
    businessForm: z.nativeEnum(BusinessForm).nullable().optional(),
    // Solo Persona Física (condicionales)
    firstName: z.string().max(100).nullable().optional(),
    lastName: z.string().max(100).nullable().optional(),
    birthDate: z.string().nullable().optional(),
    // Contacto
    emailPrimary: z.string().email("Email inválido").max(150).nullable().optional(),
    emailSecondary: z.string().email("Email inválido").max(150).nullable().optional(),
    phone: z.string().max(30).nullable().optional(),
    // Domicilio Fiscal
    fiscalDepartment: z.string().max(100).nullable().optional(),
    fiscalDistrict: z.string().max(100).nullable().optional(),
    fiscalLocality: z.string().max(100).nullable().optional(),
    fiscalNeighborhood: z.string().max(100).nullable().optional(),
    fiscalAddress: z.string().max(255).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.clientType === ClientType.PERSONA_FISICA) {
      if (!data.firstName || data.firstName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["firstName"],
          message: "Nombre requerido para Persona Física",
        });
      }
      if (!data.lastName || data.lastName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["lastName"],
          message: "Apellido requerido para Persona Física",
        });
      }
    }
  });

// ─── Representative Schema ────────────────────────────────────────────────────

export const RepresentativeSchema = z.object({
  firstName: z.string().min(2, "Nombre requerido").max(100),
  lastName: z.string().min(2, "Apellido requerido").max(100),
  documentType: z.nativeEnum(DocumentType).default(DocumentType.CEDULA_PY),
  documentNumber: z.string().min(4, "Número de documento requerido").max(30),
  nationality: z.string().max(60).nullable().optional(),
  gender: z.string().max(20).nullable().optional(),
  maritalStatus: z.string().max(30).nullable().optional(),
  role: z.nativeEnum(RepresentativeRole),
  profession: z.string().max(100).nullable().optional(),
  professionalRegistrationNumber: z.string().max(50).nullable().optional(),
  roleStartDate: z.string().nullable().optional(),
  roleEndDate: z.string().nullable().optional(),
  // Solo si role = SOCIO
  sharesCount: z.coerce.number().int().nullable().optional(),
  shareValue: z.coerce.number().nullable().optional(),
  totalSharesValue: z.coerce.number().nullable().optional(),
});

// ─── Establishment Schema ─────────────────────────────────────────────────────

export const EstablishmentSchema = z.object({
  name: z.string().min(2, "Nombre del establecimiento requerido").max(200),
  isHeadquarters: z.boolean().default(false),
  // Datos VUE/RIEL (opcionales Fase 1)
  cadastralAccount: z.string().max(50).nullable().optional(),
  padronNumber: z.string().max(30).nullable().optional(),
  estateFincaNumber: z.string().max(30).nullable().optional(),
  // Contacto
  phone: z.string().max(30).nullable().optional(),
  email: z.string().email("Email inválido").max(150).nullable().optional(),
  address: z.string().max(255).nullable().optional(),
  locationReference: z.string().max(255).nullable().optional(),
  // Geocerca (opcional Fase 1)
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  geofenceRadiusMeters: z.coerce.number().int().min(10).max(5000).nullable().optional(),
});

// ─── Contract Schema ──────────────────────────────────────────────────────────

export const ClientContractSchema = z.object({
  contractType: z.nativeEnum(ClientContractType).default(ClientContractType.ABONO_FIJO),
  status: z.nativeEnum(ContractStatus).default(ContractStatus.ACTIVO),
  monthlyAmount: z.coerce
    .number({ invalid_type_error: "Debe ser un número" })
    .min(0, "El monto debe ser mayor o igual a 0"),
  currency: z.string().max(3).default("PYG"),
  hoursBundleTotal: z.coerce.number().nullable().optional(),
  hourlyRate: z.coerce.number().nullable().optional(),
  startDate: z.string().min(1, "La fecha de inicio es obligatoria"),
  endDate: z.string().nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
});

// ─── Staff Assignment Schema ──────────────────────────────────────────────────

export const StaffAssignmentSchema = z.object({
  staffMemberId: z.coerce.number().int().min(1, "Seleccione un colaborador"),
  startDate: z.string().min(1, "La fecha de inicio es obligatoria"),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────

export type ClientFormData = z.infer<typeof ClientSchema>;
export type RepresentativeFormData = z.infer<typeof RepresentativeSchema>;
export type EstablishmentFormData = z.infer<typeof EstablishmentSchema>;
export type ClientContractFormData = z.infer<typeof ClientContractSchema>;
export type StaffAssignmentFormData = z.infer<typeof StaffAssignmentSchema>;
