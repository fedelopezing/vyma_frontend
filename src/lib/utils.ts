import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const formatCurrency = (value: number, currency: string = "PYG") => {
  return new Intl.NumberFormat("es-PY", {
    style: "currency",
    currency,
  }).format(value);
};

export function getInitials(first: string, last?: string): string {
  if (last) {
    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  }
  return first
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
}

/**
 * Formatea una fecha ISO o string (YYYY-MM-DD) a formato DD/MM/YYYY.
 */
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const cleanDate = dateStr.split("T")[0];
  const parts = cleanDate.split("-");
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

export function getAvatarStyles(index: number): string {
  const styles = [
    "bg-teal-500/20 text-teal-400 group-hover:bg-teal-500/30",
    "bg-amber-500/20 text-amber-400 group-hover:bg-amber-500/30",
    "bg-purple-500/20 text-purple-400 group-hover:bg-purple-500/30",
    "bg-blue-500/20 text-blue-400 group-hover:bg-blue-500/30",
  ];
  return styles[index % styles.length];
}

/**
 * Capitaliza el nombre de la empresa a Title Case (ej. "vyma s.a." -> "Vyma S.A.")
 */
export function capitalize(str?: string): string {
  if (!str) return "";
  return str
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .replace(/\bS\.a\b/gi, "S.A.")
    .replace(/\bSa\b/gi, "S.A.");
}

/**
 * Valida de forma segura si un valor pertenece a un Enum de TypeScript.
 * Si es válido lo retorna tipado, de lo contrario retorna el valor por defecto o string vacío.
 */
export function parseEnumValue<T extends Record<string, string | number>>(
  enumObj: T,
  value?: string | null,
  defaultValue: T[keyof T] | "" = "",
): T[keyof T] | "" {
  if (!value) return defaultValue;
  const validValues = Object.values(enumObj);
  return validValues.includes(value as T[keyof T]) ? (value as T[keyof T]) : defaultValue;
}

/**
 * Genera el arreglo de números de página con elipsis ("…") para controles de paginación.
 */
export function buildPageNumbers(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "…")[] = [1];
  if (current > 3) pages.push("…");
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) {
    pages.push(p);
  }
  if (current < total - 2) pages.push("…");
  pages.push(total);
  return pages;
}

export { formatCurrency };
