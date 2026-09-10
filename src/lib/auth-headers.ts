import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export interface AuthHeaders {
  Authorization: string;
  "X-Company-Id"?: string;
  [key: string]: string | undefined;
}

/**
 * Obtiene las cabeceras de autenticación y tenant (X-Company-Id) para ser usadas
 * en Server Actions y Server Components.
 *
 * Si no hay sesión válida (token expirado o no autenticado), redirige a /login.
 */
export async function getAuthHeaders(): Promise<AuthHeaders> {
  const session = await auth();

  if (!session?.accessToken) {
    redirect("/login");
  }

  const companyId = session.companyUuid || session.user?.company?.uuid;

  return {
    Authorization: `Bearer ${session.accessToken}`,
    ...(companyId ? { "X-Company-Id": companyId } : {}),
  };
}
