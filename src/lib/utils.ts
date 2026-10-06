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
 * Capitaliza cadenas a Title Case respetando acentos, caracteres Unicode y siglas societarias (ej. "GONZÁLEZ, JUAN CARLOS" -> "González, Juan Carlos")
 */
export function capitalize(str?: string | null): string {
  if (!str) return "";
  return str
    .toLowerCase()
    .replace(/(?:^|[^\p{L}\p{N}])\p{L}/gu, (match) => match.toUpperCase())
    .replace(/\bS\.a\b/gi, "S.A.")
    .replace(/\bSa\b/gi, "S.A.")
    .replace(/\bS\.r\.l\b/gi, "S.R.L.")
    .replace(/\bSrl\b/gi, "S.R.L.")
    .replace(/\bS\.a\.e\.c\.a\b/gi, "S.A.E.C.A.")
    .replace(/\bSaeca\b/gi, "S.A.E.C.A.")
    .replace(/\bS\.a\.s\b/gi, "S.A.S.")
    .replace(/\bSas\b/gi, "S.A.S.")
    .replace(/\bE\.i\.r\.l\b/gi, "E.I.R.L.");
}

/**
 * Formatea números enteros con separadores de miles para inputs en tiempo real (ej: 3000000 -> 3.000.000)
 * Maneja de forma segura enteros, strings formateados y decimales de base de datos (ej: "3044000.0000").
 */
export function formatNumberWithDots(val?: number | string | null): string {
  if (val === undefined || val === null || val === "") return "";
  const str = String(val).trim();
  if (/^\d+\.\d+$/.test(str)) {
    const num = Math.round(Number(str));
    return new Intl.NumberFormat("es-PY").format(num);
  }
  const clean = str.replace(/\D/g, "");
  if (!clean) return "";
  return new Intl.NumberFormat("es-PY").format(Number(clean));
}

/**
 * Parsea un string formateado con puntos a un número (ej: "3.000.000" -> 3000000)
 */
export function parseFormattedNumber(val?: string | null): number {
  if (!val) return 0;
  const clean = String(val).replace(/\./g, "").replace(/,/g, ".").replace(/\D/g, "");
  return Number(clean) || 0;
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

/**
 * Convierte un objeto plano o formulario a FormData.
 * Omite valores null o undefined, y claves excluidas opcionalmente.
 * Adjunta instancias de Blob/File como binarios y el resto convertidos a string.
 */
export function objectToFormData(
  data: Record<string, unknown>,
  options?: { exclude?: string[] },
): FormData {
  const formData = new FormData();
  const excludeSet = new Set(options?.exclude || []);

  Object.entries(data).forEach(([key, value]) => {
    if (excludeSet.has(key)) return;
    if (value === undefined || value === null) return;

    if (value instanceof Blob) {
      formData.append(key, value);
    } else {
      formData.append(key, String(value));
    }
  });

  return formData;
}

/**
 * Convierte un valor de fecha (YYYY-MM-DD) al inicio del día en formato ISO (00:00:00).
 */
export function toStartOfDayIso(dateStr?: string | null): string | undefined {
  if (!dateStr) return undefined;
  return new Date(`${dateStr}T00:00:00`).toISOString();
}

/**
 * Convierte un valor de fecha (YYYY-MM-DD) al final del día en formato ISO (23:59:59.999).
 */
export function toEndOfDayIso(dateStr?: string | null): string | undefined {
  if (!dateStr) return undefined;
  return new Date(`${dateStr}T23:59:59.999`).toISOString();
}

export { formatCurrency };
