'use server';

import {AuthError} from 'next-auth';

import {LoginFormData} from "@/@core";
import {signIn, signOut} from "@/lib";

export async function authenticate(
    prevState: string | undefined,
    formData: LoginFormData,
) {
  try {
    await signIn('credentials', {
      ...formData,
      redirect: false,
    });

    return "success";
  } catch (error) {
    return error instanceof AuthError ? 'Credenciales incorrectas' : 'Error del servidor, por favor intenta más tarde';
  }
}

const logout = async () => {
  await signOut({redirectTo: '/login'});
}

export { logout };