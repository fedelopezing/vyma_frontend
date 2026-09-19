"use client";

import * as React from "react";
import { format, isValid, startOfToday } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface DateTimePickerProps {
  value?: string; // ISO string e.g. "2026-09-18T09:00:00.000Z" or "2026-09-18T09:00"
  onChange?: (isoString: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  minDate?: Date;
  id?: string;
}

const POPULAR_SLOTS = [
  "07:30",
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
];

const HOURS = Array.from({ length: 16 }, (_, i) => String(i + 7).padStart(2, "0")); // 07 to 22
const MINUTES = ["00", "15", "30", "45"];

export function DateTimePicker({
  value,
  onChange,
  placeholder = "Seleccionar fecha y hora",
  disabled = false,
  className,
  minDate = startOfToday(),
  id,
}: DateTimePickerProps) {
  const [calendarOpen, setCalendarOpen] = React.useState(false);

  // Parse current value
  const parsed = React.useMemo(() => {
    if (!value) return { date: undefined, time: "09:00" };
    try {
      const d = new Date(value);
      if (!isValid(d)) return { date: undefined, time: "09:00" };
      const hours = String(d.getHours()).padStart(2, "0");
      const minutes = String(d.getMinutes()).padStart(2, "0");
      return { date: d, time: `${hours}:${minutes}` };
    } catch {
      return { date: undefined, time: "09:00" };
    }
  }, [value]);

  const selectedDate = parsed.date;
  const selectedTime = parsed.time;

  const handleDateSelect = (newDate?: Date) => {
    if (!newDate) {
      onChange?.("");
      return;
    }
    const [h, m] = selectedTime.split(":").map(Number);
    const combined = new Date(newDate);
    combined.setHours(h || 9, m || 0, 0, 0);
    onChange?.(combined.toISOString());
    setCalendarOpen(false);
  };

  const handleTimeChange = (newTime: string) => {
    const baseDate = selectedDate || new Date();
    const [h, m] = newTime.split(":").map(Number);
    const combined = new Date(baseDate);
    combined.setHours(h || 9, m || 0, 0, 0);
    onChange?.(combined.toISOString());
  };

  const [currHour, currMinute] = selectedTime.split(":");

  const availableHours = React.useMemo(() => {
    if (currHour && !HOURS.includes(currHour)) {
      return [...HOURS, currHour].sort((a, b) => Number(a) - Number(b));
    }
    return HOURS;
  }, [currHour]);

  const availableMinutes = React.useMemo(() => {
    if (currMinute && !MINUTES.includes(currMinute)) {
      return [...MINUTES, currMinute].sort((a, b) => Number(a) - Number(b));
    }
    return MINUTES;
  }, [currMinute]);

  return (
    <div className={cn("space-y-3", className)} id={id}>
      {/* ── 1. Date Selector (Shadcn Popover + Calendar) ── */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              className={cn(
                "h-10 w-full justify-start text-left font-normal text-xs sm:text-sm px-3 border-border/70 hover:border-primary/40 transition-colors",
                !selectedDate && "text-muted-foreground",
                selectedDate && "text-foreground font-medium border-primary/30 bg-primary/5",
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4 text-primary shrink-0" />
              {selectedDate ? (
                <span className="capitalize">
                  {format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
                </span>
              ) : (
                <span>{placeholder}</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 z-50 shadow-lg border-border" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateSelect}
              locale={es}
              disabled={(d) => (minDate ? d < minDate : false)}
              autoFocus
            />
          </PopoverContent>
        </Popover>

        {selectedDate && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange?.("")}
            className="h-10 px-2.5 text-muted-foreground hover:text-destructive shrink-0 text-xs"
            title="Limpiar fecha"
          >
            <X className="h-3.5 w-3.5 mr-1" />
            Limpiar
          </Button>
        )}
      </div>

      {/* ── 2. Time Selector Section (Quick Slots + Precision Select) ── */}
      <div className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>Hora de Inicio</span>
          </div>

          {/* Precision Hour / Minute Select */}
          <div className="flex items-center gap-1.5">
            <Select
              value={currHour || "09"}
              onValueChange={(h) => handleTimeChange(`${h}:${currMinute || "00"}`)}
              disabled={disabled}
            >
              <SelectTrigger className="h-7 w-16 text-xs px-2 font-mono">
                <SelectValue placeholder="HH" />
              </SelectTrigger>
              <SelectContent className="max-h-48 z-50">
                {availableHours.map((hour) => (
                  <SelectItem key={hour} value={hour} className="text-xs font-mono">
                    {hour} hs
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <span className="text-xs font-mono text-muted-foreground">:</span>

            <Select
              value={currMinute || "00"}
              onValueChange={(m) => handleTimeChange(`${currHour || "09"}:${m}`)}
              disabled={disabled}
            >
              <SelectTrigger className="h-7 w-16 text-xs px-2 font-mono">
                <SelectValue placeholder="MM" />
              </SelectTrigger>
              <SelectContent className="z-50">
                {availableMinutes.map((minute) => (
                  <SelectItem key={minute} value={minute} className="text-xs font-mono">
                    {minute} m
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Quick Slots Chips */}
        <div>
          <p className="text-[10px] text-muted-foreground mb-1.5 font-medium">
            Horarios frecuentes sugeridos:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_SLOTS.map((slot) => {
              const isSelected = selectedTime === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleTimeChange(slot)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] font-mono font-medium transition-all duration-150 outline-none",
                    "focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25 font-bold"
                      : "bg-background/80 hover:bg-muted border border-border/60 text-foreground hover:border-primary/30",
                  )}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
