'use server';

import {AuthError} from 'next-auth';
import {isAxiosError} from "axios";

import {LoginFormData} from "@/@core";
import {api, signIn, signOut} from "@/lib";

export async function authenticate(
    prevState: string | undefined,
    formData: LoginFormData,
) {
  try {
    const result = await signIn('credentials', {
      ...formData,
      redirect: false,
    });

    if (result?.error) throw new AuthError("CredentialsSignin");

    return "success";
  } catch (error) {
    return error instanceof AuthError ? 'Credenciales incorrectas' : 'Error del servidor, por favor intenta más tarde';
  }
}

const logout = async () => {
  await signOut({redirectTo: '/login'});
}

const login = async (data: { email: string; password: string }) => {
  try {
    const response = await api.post('/auth/login', data);
    return response.data;

  } catch (error) {
    const message = isAxiosError(error) ? error.response?.data.message : 'Error del servidor, por favor intenta más tarde';
    throw new Error(message);
  }
}

export { logout, login };