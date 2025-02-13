import Credentials from 'next-auth/providers/credentials';
import NextAuth from 'next-auth';
import {login} from "@/@core";
import { z } from 'zod';

export const authConfig = {
  secret: process.env.AUTH_SECRET,
  pages: {
    signIn: '/auth/login',
    newUser: '/auth/new-account',
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.user = user;
        token.accessToken = user.access_token;
      }
      return token;
    },

    async session({ session, token }) {
      session.user = token.user; // Incluye todos los datos del usuario
      session.accessToken = token.accessToken; // Incluye el token de acceso
      return session;
    },
  },

  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'example@example.com' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Validar las credenciales
        const parsedCredentials = z
        .object({ email: z.string().email(), password: z.string().min(6) })
        .safeParse(credentials);

        if (!parsedCredentials.success) {
          console.log('Error en la validación de credenciales');
          return null;  // Devolver null si la validación falla
        }

        const response = await login(parsedCredentials.data);
        if (!response) {
          console.log('El backend no devolvió un usuario válido');
          return null;  // Devolver null si la autenticación falla
        }

        // return response.user;
        return {
          ...response.user,
          access_token: response.access_token
        };
      },
    }),
  ],
};

export const { signIn, signOut, auth, handlers } = NextAuth(authConfig);
