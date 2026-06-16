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

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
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

export { formatCurrency };
