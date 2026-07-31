"use client";

import { Building2, ChevronDown, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CompanyOption } from "@/@core/types/auth.types";
import { useSelectCompany } from "@/app/(public)/select-company/_hooks/useSelectCompany";

interface CompanySwitcherProps {
  companies: CompanyOption[];
  currentCompanyId?: string;
}

export function CompanySwitcher({ companies, currentCompanyId }: CompanySwitcherProps) {
  const { selectCompany, isPending, variables } = useSelectCompany();

  const currentCompany = companies.find((c) => c.uuid === currentCompanyId) || companies[0];

  if (companies.length <= 1) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-secondary/30 text-foreground rounded-xl border border-border/30 text-sm font-medium h-10 select-none">
        <Building2 className="w-4 h-4 text-primary shrink-0" />
        <span className="truncate max-w-[120px] font-semibold text-xs tracking-wide">
          {currentCompany?.name || "Vyma S.A."}
        </span>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 px-3 py-2 bg-secondary/30 hover:bg-secondary/40 text-foreground rounded-xl border border-border/30 hover:border-border/50 transition-all text-sm font-medium outline-none focus-visible:ring-1 focus-visible:ring-primary/50 cursor-pointer h-10">
          <Building2 className="w-4 h-4 text-primary shrink-0" />
          <span className="truncate max-w-[120px] font-semibold text-xs tracking-wide">
            {currentCompany?.name || "Seleccionar Empresa"}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-56 mt-2 border-border/50 bg-background/95 backdrop-blur-md"
      >
        <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">
          Cambiar Empresa
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-border/50" />

        {companies.map((company) => {
          const isActive = company.uuid === currentCompanyId;
          const isLoading = isPending && variables === company.uuid;

          return (
            <DropdownMenuItem
              key={company.uuid}
              onClick={(e) => {
                if (!isActive && !isPending) {
                  e.preventDefault(); // Prevent closing dropdown immediately if loading
                  selectCompany(company.uuid);
                }
              }}
              disabled={isPending}
              className={`cursor-pointer flex items-center justify-between font-medium ${
                isActive
                  ? "focus:bg-primary/10 focus:text-primary text-primary bg-primary/5"
                  : "text-muted-foreground hover:text-foreground focus:bg-secondary/40 focus:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{company.name}</span>
                {isLoading && <Loader2 className="w-3 h-3 animate-spin text-primary" />}
              </div>
              {isActive && <span className="w-2 h-2 bg-primary rounded-full"></span>}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
