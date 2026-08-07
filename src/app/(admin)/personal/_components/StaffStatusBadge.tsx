import { cn } from "@/lib/utils";
import { StaffStatus } from "@/@core";

const statusConfig: Record<StaffStatus, { label: string; className: string }> = {
  [StaffStatus.ACTIVE]: {
    label: "Activo",
    className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  [StaffStatus.INACTIVE]: {
    label: "Inactivo",
    className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  [StaffStatus.ON_LEAVE]: {
    label: "De Licencia",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  [StaffStatus.TERMINATED]: {
    label: "Desvinculado",
    className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
};

export function StaffStatusBadge({ status }: { status: StaffStatus }) {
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
