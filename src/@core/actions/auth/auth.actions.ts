"use server";

import { AuthError } from "next-auth";
import { unstable_rethrow } from "next/navigation";

import { LoginFormData } from "@/@core";
import { signIn, signOut } from "@/lib";

// Bloqueo 6 resuelto: prevState eliminado — no se usa useActionState, sino useTransition
export async function authenticate(formData: LoginFormData): Promise<string> {
  try {
    await signIn("credentials", {
      ...formData,
      redirect: false,
    });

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
  await signOut({ redirectTo: "/login" });
}
