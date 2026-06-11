import Credentials from "next-auth/providers/credentials";
import NextAuth from "next-auth";
import { isAxiosError } from "axios";

import { api } from "@/lib/axios";
import { authConfig } from "@/@core/config/auth.config";
import type { Auth } from "@/@core";

export const { auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        try {
          const { data } = await api.post<Auth>("/auth/login", {
            email: credentials.email,
            password: credentials.password,
          });
          return data as unknown as ReturnType<typeof Object.create>;
        } catch (error) {
          const message = isAxiosError<{ message: string }>(error)
            ? (error.response?.data.message ?? "Credenciales incorrectas")
            : "Error del servidor, por favor intenta más tarde";
          throw new Error(message);
        }
      },
    }),
  ],
});
