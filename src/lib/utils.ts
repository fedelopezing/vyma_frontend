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

export { formatCurrency };
