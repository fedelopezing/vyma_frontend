'use server';

import { AuthError } from 'next-auth';
import {signIn, signOut} from "@/lib/auth";
import {LoginFormData} from "@/@core";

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
  console.log('logout');
  await signOut({ redirectTo: '/login' });
}