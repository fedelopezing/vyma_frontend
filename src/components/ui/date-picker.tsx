"use client";

import * as React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface DatePickerProps {
  value?: string | Date | null;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  clearable?: boolean;
  captionLayout?: "label" | "dropdown";
  fromYear?: number;
  toYear?: number;
  minDate?: Date;
  maxDate?: Date;
  id?: string;
  name?: string;
  modal?: boolean;
}

function parseIsoDate(val?: string | Date | null): Date | undefined {
  if (!val) return undefined;
  if (val instanceof Date) return isNaN(val.getTime()) ? undefined : val;
  const clean = String(val).split("T")[0].trim();
  const parts = clean.split("-");
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const d = new Date(year, month, day);
    return isNaN(d.getTime()) ? undefined : d;
  }
  const fallback = new Date(val);
  return isNaN(fallback.getTime()) ? undefined : fallback;
}

function formatToIso(date?: Date | null): string {
  if (!date || isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      value,
      onChange,
      placeholder = "Seleccionar fecha",
      disabled = false,
      className,
      clearable = true,
      captionLayout = "dropdown",
      fromYear = 1930,
      toYear = new Date().getFullYear() + 10,
      minDate,
      maxDate,
      id,
      name,
      modal = true,
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);
    const parsedDate = React.useMemo(() => parseIsoDate(value), [value]);

    const handleSelect = (date?: Date) => {
      if (date) {
        onChange?.(formatToIso(date));
      } else {
        onChange?.("");
      }
      setOpen(false);
    };

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange?.("");
    };

    const startMonth = React.useMemo(() => new Date(fromYear, 0), [fromYear]);
    const endMonth = React.useMemo(() => new Date(toYear, 11), [toYear]);

    return (
      <Popover open={open} onOpenChange={setOpen} modal={modal}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            id={id}
            name={name}
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-full justify-between text-left font-normal h-9 px-3 border-input bg-transparent text-sm shadow-2xs transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
              !parsedDate && "text-muted-foreground",
              className,
            )}
          >
            <div className="flex items-center gap-2 truncate">
              <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="truncate">
                {parsedDate ? format(parsedDate, "d 'de' MMMM, yyyy", { locale: es }) : placeholder}
              </span>
            </div>

            {clearable && parsedDate && !disabled && (
              <span
                role="button"
                tabIndex={0}
                aria-label="Limpiar fecha"
                onClick={handleClear}
                className="p-0.5 rounded-sm hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 border-border/60 shadow-lg z-[60]" align="start">
          <Calendar
            mode="single"
            selected={parsedDate}
            onSelect={handleSelect}
            locale={es}
            captionLayout={captionLayout}
            startMonth={startMonth}
            endMonth={endMonth}
            disabled={(date) => {
              if (minDate && date < minDate) return true;
              if (maxDate && date > maxDate) return true;
              return false;
            }}
            autoFocus
          />
        </PopoverContent>
      </Popover>
    );
  },
);

DatePicker.displayName = "DatePicker";

export const DateInput = DatePicker;
export type DateInputProps = DatePickerProps;
