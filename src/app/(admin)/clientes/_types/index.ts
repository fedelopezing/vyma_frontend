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

// ─── Address Schema ───────────────────────────────────────────────────────────

export const AddressSchema = z.object({
  displayName: z.string().max(255).nullable().optional(),
  addressLine1: z.string().max(255).nullable().optional(),
  addressLine2: z.string().max(255).nullable().optional(),
  street: z.string().max(150).nullable().optional(),
  housenumber: z.string().max(20).nullable().optional(),
  district: z.string().max(100).nullable().optional(),
  city: z.string().max(100).nullable().optional(),
  state: z.string().max(100).nullable().optional(),
  postcode: z.string().max(20).nullable().optional(),
  country: z.string().max(100).nullable().optional(),
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  resultType: z.string().max(50).nullable().optional(),
});

export type AddressFormData = z.infer<typeof AddressSchema>;

// ─── Client Schema ────────────────────────────────────────────────────────────

export const ClientSchema = z
  .object({
    clientType: z.nativeEnum(ClientType),
    ruc: z
      .string()
      .min(1, "El RUC / Cédula es obligatorio")
      .max(20, "El documento no puede exceder 20 caracteres")
      .refine((val) => /^[\d-]+$/.test(val), {
        message: "El documento solo debe contener números y guiones",
      }),
    businessName: z.string().max(200).optional().nullable(),
    fantasyName: z.string().max(200).nullable().optional(),
    taxCondition: z.nativeEnum(TaxCondition).default(TaxCondition.IVA_10),
    businessForm: z.nativeEnum(BusinessForm).nullable().optional(),
    // Solo Persona Física
    firstName: z.string().max(100).nullable().optional(),
    lastName: z.string().max(100).nullable().optional(),
    birthDate: z.string().nullable().optional(),
    // Contacto
    emailPrimary: z
      .string()
      .trim()
      .max(150)
      .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: "Email inválido",
      })
      .nullable()
      .optional(),
    emailSecondary: z
      .string()
      .trim()
      .max(150)
      .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: "Email inválido",
      })
      .nullable()
      .optional(),
    phone: z.string().max(30).nullable().optional(),
    // Domicilio Fiscal
    fiscalAddress: AddressSchema.nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.clientType === ClientType.PERSONA_JURIDICA) {
      if (!data.businessName || data.businessName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["businessName"],
          message: "Razón social requerida para Persona Jurídica",
        });
      }
      if (!data.ruc || data.ruc.trim().length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ruc"],
          message: "RUC requerido para Persona Jurídica",
        });
      }
    }
    if (data.clientType === ClientType.PERSONA_FISICA) {
      if (!data.ruc || data.ruc.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ruc"],
          message: "El RUC o Cédula es obligatorio",
        });
      }
      if (!data.firstName || data.firstName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["firstName"],
          message: "El nombre es obligatorio",
        });
      }
      if (!data.lastName || data.lastName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["lastName"],
          message: "El apellido es obligatorio",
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
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (val) => {
        if (!val) return true;
        const clean = val.replace(/\D/g, "");
        return clean.length >= 6 && clean.length <= 15 && /^[\d\s\-+().]+$/.test(val);
      },
      { message: "Número de teléfono inválido (ej: 0981 123 456 o +595 21 123456)" },
    )
    .nullable()
    .optional(),
  email: z
    .string()
    .trim()
    .max(150)
    .refine((val) => !val || /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val), {
      message: "Correo electrónico inválido (ej: sede@empresa.com)",
    })
    .nullable()
    .optional(),
  locationReference: z.string().max(255).nullable().optional(),
  address: AddressSchema.nullable().optional(),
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
  serviceId: z.coerce.number().int().positive().nullable().optional(),
  file: z.any().optional(),
  removeFile: z.boolean().optional(),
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
