import { z } from "zod";

// ── Schemas Zod ───────────────────────────────────────────────────────────────

export const LoginSchema = z.object({
  email: z.string().email({ message: "Email inválido." }),
  password: z.string().min(6, { message: "Mínimo 6 caracteres." }),
});

export const ActivateAccountSchema = z
  .object({
    password: z.string().min(8, { message: "Mínimo 8 caracteres." }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

export const SelectCompanySchema = z.object({
  companyUuid: z.string().uuid("Selección inválida"),
});

// ── Form Data ─────────────────────────────────────────────────────────────────

export type LoginFormData = z.infer<typeof LoginSchema>;
export type ActivateFormData = z.infer<typeof ActivateAccountSchema>;

// ── API Responses ─────────────────────────────────────────────────────────────

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn?: number;
};

export type Auth = AuthTokens & {
  user: User;
};

export type RefreshResponse = AuthTokens; // /auth/refresh devuelve tokens y opcionalmente expiresIn

export type CompanyOption = {
  uuid: string;
  name: string;
  role: string;
  logoUrl?: string;
  activeModules?: string[];
};

// Respuesta de login exitosa para el caso Single Tenant o Superadmin
export type AuthSuccess = {
  requiresCompanySelection: false;
  accessToken: string;
  refreshToken: string;
  expiresIn?: number;
  user: User;
};

// Respuesta de login cuando el usuario tiene múltiples empresas (Multi-Tenant)
export type AuthRequiresSelection = {
  requiresCompanySelection: true;
  selectionToken: string; // JWT temporal
  companies: CompanyOption[];
};

export type LoginResponse = AuthSuccess | AuthRequiresSelection;

// ── Entidades ─────────────────────────────────────────────────────────────────

export type User = {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  gender: string | null;
  birthdate: string | null;
  emailVerified: string | null; // ISO string, no Date (serializable para NextAuth)
  role?: string;
  isSuperAdmin?: boolean;
  company?: {
    id: string;
    uuid: string;
    name: string;
    activeModules?: string[];
  };
};
