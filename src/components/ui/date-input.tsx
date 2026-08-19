"use client";

import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DateInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value"
> {
  value?: string | null;
  onChange?: (value: string) => void;
}

function parseToDisplay(val?: string | null): string {
  if (!val) return "";
  const clean = val.split("T")[0];
  if (clean.includes("-")) {
    const parts = clean.split("-");
    if (parts.length === 3) {
      const [year, month, day] = parts;
      return `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}`;
    }
  }
  return clean;
}

function parseToIso(displayVal: string): string {
  if (!displayVal) return "";
  const parts = displayVal.split("/");
  if (parts.length === 3) {
    const [day, month, year] = parts;
    if (day.length === 2 && month.length === 2 && year.length === 4) {
      return `${year}-${month}-${day}`;
    }
  }
  return displayVal;
}

function formatMask(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
}

export const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
  ({ className, value, onChange, placeholder = "dd/mm/aaaa", disabled, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState<string>(() => parseToDisplay(value));
    const hiddenDateInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
      setDisplayValue(parseToDisplay(value));
    }, [value]);

    const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const formatted = formatMask(e.target.value);
      setDisplayValue(formatted);

      if (formatted.length === 10) {
        const iso = parseToIso(formatted);
        onChange?.(iso);
      } else if (formatted.length === 0) {
        onChange?.("");
      }
    };

    const handlePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const iso = e.target.value; // YYYY-MM-DD
      if (iso) {
        setDisplayValue(parseToDisplay(iso));
        onChange?.(iso);
      } else {
        setDisplayValue("");
        onChange?.("");
      }
    };

    const openDatePicker = () => {
      if (disabled) return;
      try {
        if (hiddenDateInputRef.current?.showPicker) {
          hiddenDateInputRef.current.showPicker();
        } else {
          hiddenDateInputRef.current?.focus();
        }
      } catch {
        hiddenDateInputRef.current?.focus();
      }
    };

    const currentIso = React.useMemo(() => {
      if (!value) return "";
      const clean = value.split("T")[0];
      if (clean.includes("-") && clean.split("-").length === 3) {
        return clean;
      }
      return parseToIso(displayValue);
    }, [value, displayValue]);

    return (
      <div className="relative flex items-center w-full">
        <input
          type="text"
          ref={ref}
          inputMode="numeric"
          value={displayValue}
          onChange={handleTextChange}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={10}
          className={cn(
            "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm pr-9",
            className,
          )}
          {...props}
        />

        {/* Picker indicator button */}
        <button
          type="button"
          tabIndex={-1}
          aria-label="Abrir calendario"
          disabled={disabled}
          onClick={openDatePicker}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed p-0.5"
        >
          <CalendarIcon className="h-4 w-4" />
        </button>

        {/* Hidden native date input to trigger native OS calendar */}
        <input
          ref={hiddenDateInputRef}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          disabled={disabled}
          value={currentIso}
          onChange={handlePickerChange}
          className="absolute opacity-0 pointer-events-none w-0 h-0"
        />
      </div>
    );
  },
);

DateInput.displayName = "DateInput";
