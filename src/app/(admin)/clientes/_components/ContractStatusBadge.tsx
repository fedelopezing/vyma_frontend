import { cn } from "@/lib/utils";
import { ContractStatus } from "@/@core";

const statusConfig: Record<ContractStatus, { label: string; className: string }> = {
  [ContractStatus.ACTIVO]: {
    label: "Activo",
    className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  [ContractStatus.VENCIDO]: {
    label: "Vencido",
    className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
  [ContractStatus.RENOVANDO]: {
    label: "Renovando",
    className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  [ContractStatus.CANCELADO]: {
    label: "Cancelado",
    className: "bg-slate-100 text-slate-500 dark:bg-slate-800/40 dark:text-slate-400",
  },
};

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  const { label, className } = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        "transition-colors duration-200",
        className,
      )}
    >
      {label}
    </span>
  );
}
