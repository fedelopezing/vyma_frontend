import type { Metadata } from "next";
import { LoginForm } from "./_components/LoginForm";

export const metadata: Metadata = {
  title: "Iniciar Sesión | Vyma SaaS",
  description:
    "Accede a tu entorno de trabajo en Vyma SaaS para gestionar tus empresas, equipos y operaciones con seguridad enterprise.",
};

export default function LoginPage() {
  return <LoginForm />;
}
