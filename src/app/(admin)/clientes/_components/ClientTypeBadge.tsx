import { cn } from "@/lib/utils";
import { ClientType } from "@/@core";

const typeConfig: Record<ClientType, { label: string; className: string }> = {
  [ClientType.PERSONA_JURIDICA]: {
    label: "Persona Jurídica",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  [ClientType.PERSONA_FISICA]: {
    label: "Persona Física",
    className: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  },
};

export function ClientTypeBadge({ type }: { type: ClientType }) {
  const { label, className } = typeConfig[type];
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
