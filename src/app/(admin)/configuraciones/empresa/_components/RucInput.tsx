"use client";

import React, { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRucInput } from "../_hooks/use-ruc-input";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface RucInputProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  isLoading?: boolean;
}

export const RucInput: React.FC<RucInputProps> = ({
  value = "",
  onChange,
  disabled = false,
  error,
  label = "RUC / Identificación Tributaria",
  required = true,
  placeholder = "80000013-7",
  isLoading = false,
}) => {
  const inputId = useId();
  const { isValid, isSuggested, suggestedFormatted, errorMessage, applySuggested } = useRucInput({
    value,
    onChange,
    externalError: error,
  });

  return (
    <div className="space-y-1.5">
      <Label htmlFor={inputId} className="text-sm font-medium">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <div className="relative">
        <Input
          id={inputId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder={placeholder}
          maxLength={11}
          className={`pr-10 ${
            errorMessage
              ? "border-destructive focus-visible:ring-destructive"
              : isValid
                ? "border-emerald-500 focus-visible:ring-emerald-500"
                : ""
          }`}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
          ) : (
            <>
              {isValid && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              {errorMessage && <AlertCircle className="w-4 h-4 text-destructive" />}
            </>
          )}
        </div>
      </div>

      {/* Sugerencia de DV calculada al vuelo */}
      {isSuggested && suggestedFormatted && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <span>DV sugerido: </span>
          <button
            type="button"
            onClick={applySuggested}
            className="font-semibold text-primary underline hover:text-primary/80 cursor-pointer"
          >
            {suggestedFormatted} (aplicar)
          </button>
        </p>
      )}

      {/* Mensaje de error (inline o externo) */}
      {errorMessage && (
        <p className="text-xs text-destructive flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
};
