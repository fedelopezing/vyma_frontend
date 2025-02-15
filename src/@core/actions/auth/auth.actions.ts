'use server';

import { AuthError } from 'next-auth';

import {LoginFormData} from "@/@core";
import {signIn, signOut} from "@/lib";

export async function authenticate(
    prevState: string | undefined,
    formData: LoginFormData,
) {
  try {
    const result = await signIn('credentials', {
      ...formData,
      redirect: false,
    });

    return 'success';

  } catch (error) {
    console.error(error)
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid credentials.';
        default:
          return 'Something went wrong.';
      }
    }
    throw error;
  }
}

export const logout = async () => {
  await signOut({ redirectTo: '/login' });
}