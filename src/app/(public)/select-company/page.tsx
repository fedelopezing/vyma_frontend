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
    redirect("/admin/calendario");
  }

  if (!session.companies || session.companies.length === 0) {
    redirect("/login");
  }

  return (
    <SessionProvider session={session}>
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#09090B] relative overflow-hidden">
        {/* Subtle Background Shader */}
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#09090B]/50 to-[#09090B]"></div>
          {/* Ornamental Gradients matching the Login screen style */}
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-teal-500/10 rounded-full blur-[100px]"></div>
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px]"></div>
        </div>

        <div className="relative z-10 w-full">
          <SelectCompanyForm companies={session.companies} />
        </div>
      </div>
    </SessionProvider>
  );
}

