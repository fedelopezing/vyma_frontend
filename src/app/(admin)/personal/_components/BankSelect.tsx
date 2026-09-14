"use client";

import { useMemo } from "react";
import { useBanks } from "@/hooks/use-banks";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Landmark } from "lucide-react";
import { BankCode } from "@/@core";

interface BankSelectProps {
  value?: string | null;
  onChange: (value: string | undefined) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

const NONE_VALUE = "__NONE__";
const OTHER_VALUE = "__OTHER__";

export function BankSelect({
  value,
  onChange,
  disabled = false,
  className,
  placeholder = "Seleccionar banco...",
}: BankSelectProps) {
  const { data: banks, isLoading } = useBanks();

  // Buscar si el valor actual coincide con algún banco del catálogo (por nombre o por código)
  const matchedBank = useMemo(() => {
    if (!value || !banks) return null;
    const clean = value.trim().toLowerCase();
    return (
      banks.find(
        (b) =>
          b.name.toLowerCase() === clean ||
          b.code.toLowerCase() === clean,
      ) || null
    );
  }, [value, banks]);

  // Determinar qué valor mostrar en el Select de Radix UI
  const selectValue = useMemo(() => {
    if (!value) return NONE_VALUE;
    if (matchedBank) {
      if (matchedBank.code === BankCode.OTHER) return OTHER_VALUE;
      return matchedBank.name;
    }
    // Si hay un valor pero no coincide con ningún banco estándar, está en modo "Otro"
    return OTHER_VALUE;
  }, [value, matchedBank]);

  const isOtherSelected = selectValue === OTHER_VALUE;

  const handleSelectChange = (newVal: string) => {
    if (newVal === NONE_VALUE) {
      onChange(undefined);
    } else if (newVal === OTHER_VALUE) {
      // Si cambia a Otro y no había un valor previo que fuera custom, inicializamos como "Otro"
      if (!value || matchedBank?.code !== BankCode.OTHER) {
        onChange("Otro");
      }
    } else {
      onChange(newVal);
    }
  };

  const handleCustomInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    onChange(text === "" ? undefined : text);
  };

  return (
    <div className="space-y-2">
      <Select
        value={selectValue}
        onValueChange={handleSelectChange}
        disabled={disabled || isLoading}
      >
        <SelectTrigger className={className}>
          <div className="flex items-center gap-2 truncate">
            <Landmark className="h-4 w-4 text-muted-foreground shrink-0" />
            <SelectValue placeholder={placeholder} />
          </div>
        </SelectTrigger>
        <SelectContent className="max-h-64">
          <SelectItem value={NONE_VALUE} className="text-muted-foreground font-normal">
            Sin banco asignado (Ninguno)
          </SelectItem>
          {banks?.map((bank) => (
            <SelectItem
              key={bank.code}
              value={bank.code === BankCode.OTHER ? OTHER_VALUE : bank.name}
            >
              {bank.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Si se selecciona "Otro", permitir especificar el nombre del banco o cooperativa */}
      {isOtherSelected && (
        <Input
          type="text"
          placeholder="Especificar nombre del banco, financiera o cooperativa"
          value={value === "Otro" ? "" : value || ""}
          onChange={handleCustomInputChange}
          disabled={disabled}
          className="text-sm"
          autoFocus
        />
      )}
    </div>
  );
}
