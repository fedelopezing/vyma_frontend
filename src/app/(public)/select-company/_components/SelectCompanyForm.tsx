"use client";

import { getInitials, getAvatarStyles } from "@/lib/utils";
import { Loader2, LogOut } from "lucide-react";
import { useSelectCompany } from "../_hooks/useSelectCompany";
import Image from "next/image";
import type { CompanyOption } from "@/@core/types/auth.types";

interface SelectCompanyFormProps {
  companies: CompanyOption[];
}

export function SelectCompanyForm({ companies }: SelectCompanyFormProps) {
  const {
    selectCompany,
    isPending: isSelecting,
    error,
    variables,
    logout,
    isLoggingOut,
  } = useSelectCompany();

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center">
      {/* Header Section */}
      <header className="w-full mb-8 flex flex-col items-center text-center">
        <div className="h-14 mb-8 flex items-center justify-center transform transition-transform hover:scale-105 duration-300">
          <Image
            src="/images/svgs/logo-alt.svg"
            alt="Vyma logo"
            width={150}
            height={64}
            priority
          />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
          Selecciona una empresa
        </h1>
        <p className="text-zinc-400 text-sm max-w-xs opacity-80">
          Tu sesión global está activa. Elige el entorno de trabajo al que deseas ingresar.
        </p>
      </header>

      {/* Error Message */}
      {error && (
        <div className="w-full mb-6 p-4 text-sm text-red-400 bg-red-950/20 border border-red-800/50 rounded-xl">
          {error}
        </div>
      )}

      {/* Tenant List */}
      <section className="w-full space-y-4">
        {companies.map((company, index) => {
          const isLoading = isSelecting && variables === company.uuid;

          return (
            <button
              key={company.uuid}
              onClick={() => selectCompany(company.uuid)}
              disabled={isSelecting || isLoggingOut}
              className="w-full flex items-center p-4 bg-[#1c1b1b] hover:bg-[#2a2a2a] border border-[#3c4948]/30 hover:border-[#4edad3]/50 rounded-xl transition-all duration-200 group text-left relative hover:-translate-y-[2px] hover:shadow-[0_10px_30px_-10px_rgba(78,218,211,0.1)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mr-4 shrink-0 transition-colors ${getAvatarStyles(index)}`}>
                {getInitials(company.name)}
              </div>
              <div className="flex-grow flex flex-col">
                <span className="text-sm font-semibold text-white group-hover:text-[#4edad3] transition-colors">
                  {company.name}
                </span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest mt-0.5">
                  Entorno de Trabajo
                </span>
              </div>

              {isLoading ? (
                <Loader2 className="w-5 h-5 text-[#4edad3] animate-spin shrink-0 ml-4" />
              ) : (
                <div className="shrink-0 bg-[#4F46E5] px-3 py-1 rounded-full border border-indigo-500/20">
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                    {company.role}
                  </span>
                </div>
              )}
            </button>
          );
        })}

        {/* Action Area / Footer */}
        <div className="pt-8 flex flex-col items-center gap-6">
          <footer className="mt-4">
            <button
              onClick={logout}
              disabled={isSelecting || isLoggingOut}
              className="text-zinc-400 hover:text-[#4edad3] disabled:opacity-50 transition-colors flex items-center gap-2 group text-sm font-medium"
            >
              {isLoggingOut ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              )}
              Cerrar sesión
            </button>
          </footer>
        </div>
      </section>
    </div>
  );
}
