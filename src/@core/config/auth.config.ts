import type { NextAuthConfig } from "next-auth";
import { JWT } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    // Persistir datos del usuario en el token JWT
    async jwt({ token, user }) {
      if (user) {
        const userAuth = user as JWT;
        token.access_token = userAuth.access_token;
        token.user = userAuth.user;
      }
      return token;
    },

    // Exponer el token en la sesión del cliente
    async session({ session, token }) {
      const userAuth = token as JWT;
      session.access_token = userAuth.access_token;
      session.user = userAuth.user;
      return session;
    },

    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAdmin = nextUrl.pathname.startsWith("/admin");

      // Si el usuario está en /admin y no está logueado, redirigir al login
      if (isOnAdmin && !isLoggedIn) {
        return Response.redirect(new URL("/login", nextUrl));
      }

      // Si el usuario está logueado pero no está en /admin, redirigir a /admin/calendario
      if (isLoggedIn && !isOnAdmin) {
        return Response.redirect(new URL("/admin/calendario", nextUrl));
      }

      // Permitir acceso en otros casos
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
