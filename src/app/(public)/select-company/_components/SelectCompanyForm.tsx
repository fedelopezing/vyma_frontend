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
    <div className="w-full bg-background sm:bg-card/20 sm:backdrop-blur-xl sm:border sm:border-border/20 p-6 sm:p-10 rounded-2xl sm:shadow-2xl sm:shadow-black/50 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 duration-1000 flex flex-col items-center">
      {/* Header Section */}
      <header className="w-full mb-8 flex flex-col items-center text-center">
        <div className="h-14 mb-8 flex items-center justify-center transform transition-transform hover:scale-105 duration-300">
          <Image
            src="/images/svgs/logo.svg"
            alt="Vyma logo"
            width={150}
            height={64}
            className="h-12 w-auto object-contain dark:hidden"
            priority
          />
          <Image
            src="/images/svgs/logo-alt.svg"
            alt="Vyma logo"
            width={150}
            height={64}
            className="h-12 w-auto object-contain hidden dark:block"
            priority
          />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground mb-2">
          Selecciona tu Organización
        </h1>
        <p className="text-muted-foreground text-sm max-w-sm opacity-90">
          Tu identidad ha sido verificada. Selecciona el espacio de trabajo al que deseas acceder
          para continuar.
        </p>
      </header>

      {/* Error Message */}
      {error && (
        <div className="w-full mb-6 p-4 text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-xl font-medium">
          {error}
        </div>
      )}

      {/* Tenant List */}
      <section className="w-full space-y-3">
        {companies.map((company, index) => {
          const isLoading = isSelecting && variables === company.uuid;

          return (
            <button
              key={company.uuid}
              onClick={() => selectCompany(company.uuid)}
              disabled={isSelecting || isLoggingOut}
              className="w-full flex items-center p-3.5 bg-secondary/30 hover:bg-secondary/70 border border-border/40 hover:border-primary/50 rounded-xl transition-all duration-200 group text-left relative hover:-translate-y-[2px] hover:shadow-lg hover:shadow-primary/5 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-base mr-3.5 shrink-0 transition-colors shadow-sm ${getAvatarStyles(index)}`}
              >
                {getInitials(company.name)}
              </div>
              <div className="flex-grow flex flex-col justify-center min-w-0">
                <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                  {company.name}
                </span>
                <span className="text-[10px] text-muted-foreground/70 uppercase tracking-widest mt-0.5 font-medium leading-none">
                  Workspace
                </span>
              </div>

              {isLoading ? (
                <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0 ml-3" />
              ) : company.role ? (
                <div className="shrink-0 inline-flex items-center justify-center bg-primary/10 px-2 py-1 rounded-md border border-primary/20 transition-colors group-hover:bg-primary/20 group-hover:border-primary/40 ml-3">
                  <span className="text-[10px] font-semibold text-primary uppercase tracking-wider leading-none">
                    {company.role}
                  </span>
                </div>
              ) : null}
            </button>
          );
        })}

        {/* Action Area / Footer */}
        <div className="pt-8 flex flex-col items-center">
          <button
            onClick={logout}
            disabled={isSelecting || isLoggingOut}
            className="text-muted-foreground/70 hover:text-foreground disabled:opacity-50 transition-colors flex items-center gap-2 group text-sm font-medium"
          >
            {isLoggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            )}
            Cerrar sesión segura
          </button>
        </div>
      </section>
    </div>
  );
}
