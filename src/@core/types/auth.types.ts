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

// ── Form Data ─────────────────────────────────────────────────────────────────

export type LoginFormData = z.infer<typeof LoginSchema>;
export type ActivateFormData = z.infer<typeof ActivateAccountSchema>;

// ── API Responses ─────────────────────────────────────────────────────────────

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

export type Auth = AuthTokens & {
  user: User;
};

export type RefreshResponse = AuthTokens; // /auth/refresh devuelve solo tokens

// ── Entidades ─────────────────────────────────────────────────────────────────

export type User = {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  gender: string | null;
  birthdate: string | null;
  emailVerified: string | null; // ISO string, no Date (serializable para NextAuth)
};
