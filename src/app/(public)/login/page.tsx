import type { Metadata } from "next";

import { LoginForm } from "./_components/LoginForm";

export const metadata: Metadata = {
  title: "Iniciar Sesión",
  description: "Accede a tu cuenta de Vyma para gestionar tus reservas.",
};

export default function LoginPage() {
  return <LoginForm />;
}
