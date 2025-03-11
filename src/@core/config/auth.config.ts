import type {NextAuthConfig} from 'next-auth';
import { JWT } from "next-auth";

export const authConfig = {
  pages: {
    signIn: '/login',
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
    session: async function ({ session, token }) {
      const userAuth = token as JWT;
      session.access_token = userAuth.access_token;
      session.user = userAuth.user;
      return session;
    },

    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith("/admin");

      if (isOnDashboard) return isLoggedIn;
      if (isLoggedIn) return Response.redirect(new URL("/admin/calendario", nextUrl));
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;