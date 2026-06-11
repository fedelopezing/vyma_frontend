import type { NextAuthConfig } from "next-auth";
import type { Auth } from "@/@core";

// Rutas centralizadas — evitar hardcoding disperso (§4.2)
const ROUTES = {
  signIn: "/login",
  dashboard: "/admin/calendario",
  publicPaths: ["/login", "/forgot-password", "/activate"],
} as const;

export const authConfig = {
  pages: {
    signIn: ROUTES.signIn,
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    // Persistir datos del usuario en el token JWT
    async jwt({ token, user }) {
      if (user) {
        // NextAuth v5 beta: authorize() retorna nuestro Auth del backend.
        // El sistema de tipos interno no lo conoce sin el cast intermedio.
        // La declaración en next-auth.d.ts garantiza la forma correcta en runtime.
        const authData = user as unknown as Auth;
        token.access_token = authData.access_token;
        token.refresh_token = authData.refresh_token;
        token.user = authData.user;
      }
      return token;
    },

    // Exponer el token en la sesión del cliente (tipos garantizados por next-auth.d.ts)
    async session({ session, token }) {
      session.access_token = token.access_token;
      session.refresh_token = token.refresh_token;
      session.user = token.user as unknown as typeof session.user;
      return session;
    },

    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAdmin = nextUrl.pathname.startsWith("/admin");
      const isPublic = ROUTES.publicPaths.some((p) =>
        nextUrl.pathname.startsWith(p)
      );

      // Usuario no autenticado intentando acceder a área protegida
      if (isOnAdmin && !isLoggedIn) {
        return Response.redirect(new URL(ROUTES.signIn, nextUrl));
      }

      // Usuario autenticado intentando acceder a ruta pública (ej. /login)
      if (isLoggedIn && isPublic) {
        return Response.redirect(new URL(ROUTES.dashboard, nextUrl));
      }

      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
