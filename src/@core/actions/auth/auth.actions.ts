"use server";

import { AuthError } from "next-auth";
import { unstable_rethrow } from "next/navigation";

import { LoginFormData, ActivateFormData } from "@/@core";
import { signIn, signOut } from "@/lib";
import { auth } from "@/lib/auth";
import { api } from "@/lib/axios";
import { isAxiosError } from "axios";

// Bloqueo 6 resuelto: prevState eliminado — no se usa useActionState, sino useTransition
export async function authenticate(formData: LoginFormData): Promise<string> {
  try {
    await signIn("credentials", {
      ...formData,
      redirect: false,
    });

    const session = await auth();
    if (session?.requiresCompanySelection) {
      return "requires_selection";
    }

    return "success";
  } catch (error) {
    unstable_rethrow(error);
    return error instanceof AuthError
      ? "Credenciales incorrectas"
      : "Error del servidor, por favor intenta más tarde";
  }
}

// Bloqueo 7 resuelto: logout unificado como function declaration (consistencia con authenticate)
export async function logout() {
  try {
    const session = await auth();
    if (session?.accessToken) {
      await api.post(
        "/auth/logout",
        {},
        { headers: { Authorization: `Bearer ${session.accessToken}` } },
      );
    }
  } catch (error) {
    console.error("Error logging out in backend:", error);
  } finally {
    await signOut({ redirectTo: "/login" });
  }
}

// Activar cuenta
export async function activateAccount(token: string, formData: ActivateFormData): Promise<string> {
  try {
    await api.post("/auth/activate", {
      token,
      password: formData.password,
    });
    return "success";
  } catch (error) {
    if (isAxiosError<{ message: string }>(error)) {
      return error.response?.data?.message || "Error al activar la cuenta, intenta más tarde";
    }
    return "Error al activar la cuenta, intenta más tarde";
  }
}
