'use server';

import { api } from "@/lib/axios";
import { isAxiosError } from "axios";
import {signIn} from "@/@core";


export async function authenticate(
    prevState: string | undefined,
    formData: FormData
) {
  try {
    const credentials = Object.fromEntries(formData);
    const result = await signIn('credentials', {
      ...credentials,
      redirect: false,
    });

    // Verifier to check if the credentials are valid
    if (result?.error) {
      throw new Error(result.error || 'Error desconocido durante la autenticación');
    }

    return 'success';

  } catch (error) {
    return 'CredentialsSignin';
  }
}


const login = async (data: { email: string; password: string }) => {
  try {
    const response = await api.post('/login', data);
    return response.data;

  } catch (error) {
    if (isAxiosError(error)) {
      throw new Error(error.response?.data.message || 'Error del servidor, por favor intenta mas tarde');
    }
  }
}

export { login };