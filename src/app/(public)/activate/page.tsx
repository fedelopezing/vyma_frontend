import { Metadata } from "next";
import { ActivateForm } from "./_components/ActivateForm";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Activar Cuenta | Vyma",
  description: "Activa tu cuenta de Vyma ingresando una nueva contraseña.",
};

interface PageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function ActivatePage({ searchParams }: PageProps) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <div className="h-screen bg-[url(/images/webps/bg-body.webp)] bg-cover bg-no-repeat bg-center flex justify-center items-center">
        <div className="flex flex-col items-center bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-8 rounded-lg shadow-lg border text-center max-w-md w-full mx-4">
          <h1 className="text-2xl font-bold tracking-tight text-destructive mb-2">
            Enlace Inválido
          </h1>
          <p className="text-muted-foreground mb-6">
            El enlace de activación es inválido o no contiene un token de seguridad. Por favor,
            solicita un nuevo enlace.
          </p>
          <Button asChild>
            <Link href="/login">Ir a Iniciar Sesión</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <ActivateForm token={token} />;
}
