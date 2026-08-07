import { auth } from "@/lib/auth";

export interface AuthHeaders {
  Authorization: string;
  "X-Company-Id"?: string;
  [key: string]: string | undefined;
}

/**
 * Obtiene las cabeceras de autenticación y tenant (X-Company-Id) para ser usadas
 * en Server Actions y Server Components.
 */
export async function getAuthHeaders(): Promise<AuthHeaders> {
  const session = await auth();

  if (!session?.accessToken) {
    throw new Error("No autorizado");
  }

  const companyId = session.companyUuid || session.user?.company?.uuid;

  return {
    Authorization: `Bearer ${session.accessToken}`,
    ...(companyId ? { "X-Company-Id": companyId } : {}),
  };
}
