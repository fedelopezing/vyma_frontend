import Credentials from 'next-auth/providers/credentials';
import NextAuth from 'next-auth';

import {isAxiosError} from "axios";
import {api} from "@/lib/axios";
import {authConfig} from "@/@core/config/auth.config";

export const { auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        try {
          const response = await api.post('/auth/login', {email: credentials.email, password: credentials.password});
          return response.data;

        }catch (error) {
          const message = isAxiosError(error) ? error.response?.data.message : 'Error del servidor, por favor intenta más tarde';
          throw new Error(message);
        }
      },
    }),
  ]
});