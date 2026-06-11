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

export { formatCurrency };
