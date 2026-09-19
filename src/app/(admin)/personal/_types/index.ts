import { z } from "zod";
import { StaffStatus, ContractType, PaymentType, StaffGender } from "@/@core";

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

export const StaffMemberSchema = z.object({
  userId: z.number().nullable().optional(),
  // Datos personales
  firstName: z.string().min(2, "Nombre requerido").max(100),
  lastName: z.string().min(2, "Apellido requerido").max(100),
  nationalId: z
    .string()
    .min(5, "CI debe tener al menos 5 caracteres")
    .max(20, "CI no puede exceder 20 caracteres")
    .regex(/^[\d.]+$/, "La CI solo debe contener números y puntos"),
  phone: z.string().max(30).nullable().optional(),
  email: z
    .string()
    .trim()
    .max(150)
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Email inválido",
    })
    .nullable()
    .optional(),
  address: AddressSchema.nullable().optional(),
  gender: z.nativeEnum(StaffGender).default(StaffGender.OTHER),
  birthDate: z.string().nullable().optional(),
  // Datos laborales
  position: z.string().min(1, "El cargo es obligatorio").max(100),
  positionId: z.number().nullable().optional(),
  contractType: z.nativeEnum(ContractType).default(ContractType.FULL_TIME),
  hireDate: z.string().min(1, "La fecha de ingreso es obligatoria"),
  terminationDate: z.string().nullable().optional(),
  assignedLocation: z.string().max(255).nullable().optional(),
  assignedEstablishmentId: z.string().nullable().optional(),
  // Parámetros salariales
  baseSalary: z.coerce
    .number({ invalid_type_error: "Debe ser un número" })
    .min(0, "El salario debe ser mayor o igual a 0"),
  paymentType: z.nativeEnum(PaymentType).default(PaymentType.MONTHLY),
  hourlyRate: z.coerce.number().nullable().optional(),
  hasIpsCoverage: z.boolean().default(true),
  bankName: z.string().max(100).nullable().optional(),
  bankAccountNumber: z.string().max(50).nullable().optional(),
});

export const UpdateStaffStatusSchema = z.object({
  status: z.nativeEnum(StaffStatus, { required_error: "El estado es obligatorio" }),
});

export const UploadStaffDocumentSchema = z.object({
  title: z
    .string()
    .min(2, "El título debe tener al menos 2 caracteres")
    .max(150, "El título no puede exceder 150 caracteres"),
  category: z.string().min(1, "La categoría es obligatoria"),
  file: z
    .custom<File | null | undefined>(
      (val) => val === undefined || val === null || val instanceof File,
    )
    .refine((file) => file instanceof File, "Por favor selecciona un archivo (PDF o Imagen)"),
});

export type StaffMemberFormData = z.infer<typeof StaffMemberSchema>;
export type UpdateStaffStatusFormData = z.infer<typeof UpdateStaffStatusSchema>;
export type UploadStaffDocumentFormData = z.infer<typeof UploadStaffDocumentSchema>;
