import { redirect } from "next/navigation";
import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { SessionProvider } from "next-auth/react";
import { SelectCompanyForm } from "./_components/SelectCompanyForm";

export const metadata: Metadata = {
  title: "Selecciona tu Organización | Vyma CRM",
  description: "Elige el espacio de trabajo al que deseas acceder",
};

export default async function SelectCompanyPage() {
  const session = await auth();

  // Si no hay sesión o no requiere selección, el middleware o config.auth debería redirigirlo,
  // pero hacemos un doble check de seguridad en el RSC.
  if (!session?.user) {
    redirect("/login");
  }

  if (!session.requiresCompanySelection) {
    redirect("/dashboard");
  }

  if (!session.companies || session.companies.length === 0) {
    redirect("/login");
  }

  return (
    <SessionProvider session={session}>
      <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden transition-all duration-300">
        {/* Subtle Background Glow matching Login screen style */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500 blur-[120px] rounded-full"></div>
        </div>

        <div className="relative z-10 w-full max-w-[460px]">
          <SelectCompanyForm companies={session.companies} />
        </div>

        <footer className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none">
          <div className="pointer-events-auto">
            <a
              className="text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors duration-200"
              href="#"
            >
              © 2026 Vyma Enterprise Platform • Ayuda & Términos
            </a>
          </div>
        </footer>
      </div>
    </SessionProvider>
  );
}
