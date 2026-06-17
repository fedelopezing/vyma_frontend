import type { NextAuthConfig, Session } from "next-auth";
import type { JWT } from "next-auth/jwt";
import type { LoginResponse } from "@/@core/types/auth.types";
import { capitalize } from "@/lib/utils";

// Rutas centralizadas — evitar hardcoding disperso (§4.2)
const ROUTES = {
  signIn: "/login",
  dashboard: "/admin/calendario",
  publicPaths: ["/login", "/forgot-password", "/activate"],
} as const;

function handleJwtToken(
  token: JWT,
  user?: unknown,
  trigger?: "signIn" | "signUp" | "update",
  session?: Partial<Session>,
): JWT {
  // Trigger "update" es llamado cuando el frontend recibe los tokens definitivos
  if (trigger === "update" && session) {
    const updatedUser = session.user
      ? ({
          ...session.user,
        } as typeof session.user & { company?: { id?: string; uuid?: string; name?: string } })
      : undefined;

    if (updatedUser?.company) {
      updatedUser.company.name = capitalize(updatedUser.company.name);
    }

    return {
      ...token,
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      requiresCompanySelection: false,
      companyUuid: session.companyUuid,
      ...(updatedUser ? { user: updatedUser } : {}),
    };
  }

  if (user) {
    const authData = user as unknown as LoginResponse;
    if (authData.requiresCompanySelection) {
      // Capitalizar nombres en la lista de selección
      const capitalizedCompanies =
        authData.companies?.map((c) => ({
          ...c,
          name: capitalize(c.name),
        })) || [];

      return {
        ...token,
        requiresCompanySelection: true,
        selectionToken: authData.selectionToken,
        companies: capitalizedCompanies,
      };
    } else {
      const userObj = { ...authData.user };
      if (userObj.company) {
        userObj.company = {
          ...userObj.company,
          name: capitalize(userObj.company.name),
        };
      }

      // Normalización para Single-Tenant: Mapeamos la empresa individual al array de compañías
      const normalizedCompanies = userObj.company
        ? [
            {
              uuid: userObj.company.uuid,
              name: userObj.company.name,
              role: userObj.role || "unknown", // Idealmente el role viene en el authData
            },
          ]
        : [];

      return {
        ...token,
        requiresCompanySelection: false,
        accessToken: authData.accessToken,
        refreshToken: authData.refreshToken,
        user: userObj,
        companies: normalizedCompanies,
        companyUuid: userObj.company?.uuid,
      };
    }
  }

  return token;
}

/**
 * Sincroniza la sesión expuesta al cliente con los datos almacenados en el JWT.
 */
function syncSession(session: Session, token: JWT): Session {
  session.accessToken = token.accessToken;
  session.refreshToken = token.refreshToken;
  session.requiresCompanySelection = token.requiresCompanySelection;
  session.selectionToken = token.selectionToken;
  session.companyUuid = token.companyUuid;
  session.companies = token.companies;

  if (token.user) {
    session.user = token.user as typeof session.user;
  }
  return session;
}

/**
 * Define la ruta de redirección en base al estado del usuario y la ruta solicitada.
 * Retorna true si tiene autorización, o una URL/ruta a redirigir en caso contrario.
 */
function evaluateAccess(
  isLoggedIn: boolean,
  requiresSelection: boolean,
  pathname: string,
): string | boolean {
  const isOnAdmin = pathname.startsWith("/admin");
  const isSelectCompany = pathname === "/select-company";
  const isPublic = ROUTES.publicPaths.some((p) => pathname.startsWith(p));

  // 1. Si no está logueado y va a un área protegida (admin o selección de empresa)
  if (!isLoggedIn && (isOnAdmin || isSelectCompany)) {
    return ROUTES.signIn;
  }

  // 2. Si está logueado pero requiere seleccionar empresa (Multi-Tenant)
  if (isLoggedIn && requiresSelection) {
    return isSelectCompany ? true : "/select-company";
  }

  // 3. Si ya está logueado, NO requiere selección, pero intenta ir a rutas públicas o de selección
  if (isLoggedIn && !requiresSelection && (isPublic || isSelectCompany)) {
    return ROUTES.dashboard;
  }

  // 4. Permitir el paso por defecto
  return true;
}

export const authConfig = {
  pages: {
    signIn: ROUTES.signIn,
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      return handleJwtToken(token, user, trigger, session);
    },

    async session({ session, token }) {
      return syncSession(session, token);
    },

    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const requiresSelection = auth?.requiresCompanySelection === true;
      const accessResult = evaluateAccess(isLoggedIn, requiresSelection, nextUrl.pathname);

      if (typeof accessResult === "string") {
        return Response.redirect(new URL(accessResult, nextUrl));
      }

      return accessResult;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
