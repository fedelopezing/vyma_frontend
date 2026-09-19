import { z } from "zod";
import type {
  ReservationStatus,
  PriceOverrideMotive,
  StaffAssignmentRole,
  ReservationLocationType,
} from "@/@core";

export type { ReservationLocationType };

export const RESERVATION_STATUSES = [
  "DRAFT",
  "CONFIRMED",
  "EN_ROUTE",
  "IN_PROGRESS",
  "COMPLETED",
  "RESCHEDULED",
  "CANCELLED",
] as const;

export const PRICE_OVERRIDE_MOTIVES = [
  "COMMERCIAL",
  "URGENCY",
  "LOGISTICS",
  "ITEM_CONDITION",
] as const;

export const STAFF_ROLES = ["LEAD", "OPERATIVE"] as const;

export const STATUS_LABELS: Record<ReservationStatus, string> = {
  DRAFT: "Borrador",
  CONFIRMED: "Confirmada",
  EN_ROUTE: "En Camino",
  IN_PROGRESS: "En Ejecución",
  COMPLETED: "Completada",
  RESCHEDULED: "Reprogramada",
  CANCELLED: "Cancelada",
};

export const STATUS_BADGE_CLASSES: Record<
  ReservationStatus,
  { bg: string; text: string; border: string; dot: string }
> = {
  DRAFT: {
    bg: "bg-muted/60",
    text: "text-muted-foreground",
    border: "border-border/60",
    dot: "bg-muted-foreground/60",
  },
  CONFIRMED: {
    bg: "bg-blue-500/15",
    text: "text-blue-500 dark:text-blue-400",
    border: "border-blue-500/30",
    dot: "bg-blue-500",
  },
  EN_ROUTE: {
    bg: "bg-amber-500/15",
    text: "text-amber-600 dark:text-amber-400",
    border: "border-amber-500/30",
    dot: "bg-amber-500",
  },
  IN_PROGRESS: {
    bg: "bg-primary/15",
    text: "text-primary",
    border: "border-primary/30",
    dot: "bg-primary",
  },
  COMPLETED: {
    bg: "bg-emerald-500/15",
    text: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/30",
    dot: "bg-emerald-500",
  },
  RESCHEDULED: {
    bg: "bg-purple-500/15",
    text: "text-purple-600 dark:text-purple-400",
    border: "border-purple-500/30",
    dot: "bg-purple-500",
  },
  CANCELLED: {
    bg: "bg-red-500/15",
    text: "text-red-600 dark:text-red-400",
    border: "border-red-500/30",
    dot: "bg-red-500",
  },
};

export const PRICE_OVERRIDE_MOTIVE_LABELS: Record<PriceOverrideMotive, string> = {
  COMMERCIAL: "Comercial / Fidelización",
  URGENCY: "Urgencia / Fuera de horario",
  LOGISTICS: "Logística / Distancia",
  ITEM_CONDITION: "Condición del Servicio / Diagnóstico",
};

export const STAFF_ROLE_LABELS: Record<StaffAssignmentRole, string> = {
  LEAD: "Líder de Cuadrilla",
  OPERATIVE: "Operativo",
};

export const VALID_FSM_TRANSITIONS: Record<ReservationStatus, ReservationStatus[]> = {
  DRAFT: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["EN_ROUTE", "CANCELLED"],
  EN_ROUTE: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  RESCHEDULED: [],
  CANCELLED: [],
};

export const LOCATION_TYPES = ["IN_HOUSE", "ESTABLISHMENT", "CUSTOM_ADDRESS"] as const;

export const LOCATION_TYPE_LABELS: Record<
  (typeof LOCATION_TYPES)[number],
  { title: string; subtitle: string; short: string }
> = {
  IN_HOUSE: {
    title: "En Nuestro Local (In-House)",
    subtitle: "El servicio se realiza en nuestras instalaciones / spa",
    short: "Local Central (In-House)",
  },
  ESTABLISHMENT: {
    title: "Sede del Cliente",
    subtitle: "Sucursal registrada del cliente (Field Service)",
    short: "Sede Registrada",
  },
  CUSTOM_ADDRESS: {
    title: "Dirección Personalizada",
    subtitle: "Dirección ad-hoc o a domicilio",
    short: "Dirección a Medida",
  },
};

// ================= ZOD SCHEMAS ================= //

export const CustomAddressSchema = z.object({
  street: z.string().min(3, "La calle y número son obligatorios (mínimo 3 caracteres)").max(200),
  city: z.string().min(2, "La ciudad es obligatoria (mínimo 2 caracteres)").max(100),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
});

export const CreateReservationSchema = z
  .object({
    serviceId: z.coerce.number().int().positive("El servicio es obligatorio"),
    clientId: z.string().uuid("Selecciona un cliente válido"),
    locationType: z
      .enum(LOCATION_TYPES, {
        required_error: "El tipo de ubicación es obligatorio",
      })
      .default("IN_HOUSE"),
    establishmentId: z
      .string()
      .uuid("Establecimiento inválido")
      .optional()
      .or(z.literal(""))
      .transform((val) => (val === "" ? undefined : val)),
    customAddress: CustomAddressSchema.optional(),
    scheduledAt: z.string().min(1, "Fecha y hora de inicio requeridas"),
    scheduledEndAt: z.string().optional(),
    technicalSpecs: z.record(z.unknown()).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.locationType === "ESTABLISHMENT" && !data.establishmentId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debes seleccionar un establecimiento / sucursal",
        path: ["establishmentId"],
      });
    }
    if (data.locationType === "CUSTOM_ADDRESS") {
      if (!data.customAddress?.street || data.customAddress.street.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "La calle / dirección es obligatoria (mínimo 3 caracteres)",
          path: ["customAddress", "street"],
        });
      }
      if (!data.customAddress?.city || data.customAddress.city.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "La ciudad es obligatoria (mínimo 2 caracteres)",
          path: ["customAddress", "city"],
        });
      }
    }
  })
  .transform((data) => {
    if (data.locationType === "IN_HOUSE") {
      return {
        ...data,
        establishmentId: undefined,
        customAddress: undefined,
      };
    }
    if (data.locationType === "ESTABLISHMENT") {
      return {
        ...data,
        customAddress: undefined,
      };
    }
    if (data.locationType === "CUSTOM_ADDRESS") {
      return {
        ...data,
        establishmentId: undefined,
      };
    }
    return data;
  });

export type CustomAddressFormData = z.infer<typeof CustomAddressSchema>;

export const StaffAssignmentItemSchema = z.object({
  staffMemberId: z.coerce.number().int().positive("ID de colaborador inválido"),
  assignmentRole: z.enum(STAFF_ROLES, {
    required_error: "El rol es obligatorio",
  }),
});

export const AssignStaffSchema = z.object({
  staffAssignments: z
    .array(StaffAssignmentItemSchema)
    .min(1, "Debe asignar al menos un colaborador"),
});

export const PriceOverrideSchema = z.object({
  newPrice: z.coerce.number().min(0, "El precio no puede ser negativo"),
  motive: z.enum(PRICE_OVERRIDE_MOTIVES, {
    required_error: "Selecciona un motivo justificado",
  }),
  notes: z
    .string()
    .max(500, "Las observaciones no pueden superar 500 caracteres")
    .optional()
    .or(z.literal("")),
});

export const RescheduleSchema = z.object({
  scheduledAt: z.string().min(1, "Fecha y hora de inicio requerida"),
  scheduledEndAt: z.string().optional(),
  staffAssignments: z
    .array(StaffAssignmentItemSchema)
    .min(1, "Debes asignar al menos un colaborador"),
});

export const TransitionStatusSchema = z
  .object({
    newStatus: z.enum(RESERVATION_STATUSES),
    cancellationReason: z.string().optional(),
    checkinLat: z.number().optional(),
    checkinLng: z.number().optional(),
  })
  .refine(
    (data) => {
      if (data.newStatus === "CANCELLED") {
        return Boolean(data.cancellationReason && data.cancellationReason.trim().length >= 5);
      }
      return true;
    },
    {
      message: "El motivo de cancelación es obligatorio (mínimo 5 caracteres)",
      path: ["cancellationReason"],
    },
  );

export type CreateReservationInput = z.input<typeof CreateReservationSchema>;
export type CreateReservationFormData = z.input<typeof CreateReservationSchema>;
export type StaffAssignmentItemFormData = z.infer<typeof StaffAssignmentItemSchema>;
export type AssignStaffFormData = z.infer<typeof AssignStaffSchema>;
export type PriceOverrideFormData = z.infer<typeof PriceOverrideSchema>;
export type RescheduleFormData = z.infer<typeof RescheduleSchema>;
export type TransitionStatusFormData = z.infer<typeof TransitionStatusSchema>;
