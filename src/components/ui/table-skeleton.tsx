import { Skeleton } from "@/components/ui/skeleton";

export interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  showFilterBar?: boolean;
  className?: string;
}

/**
 * Componente universal de Skeleton de Carga para Tablas en todos los módulos de Vyma.
 */
export function TableSkeleton({
  rows = 5,
  columns = 6,
  showFilterBar = true,
  className = "",
}: TableSkeletonProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      {showFilterBar && (
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border border-border/50 shadow-2xs">
          <div className="flex flex-1 gap-3 items-center w-full">
            <Skeleton className="h-10 w-full max-w-sm rounded-xl" />
            <Skeleton className="h-10 w-[180px] rounded-xl" />
          </div>
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      )}

      <div className="rounded-xl border border-border/50 bg-card overflow-hidden shadow-2xs space-y-3 p-4">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="flex items-center justify-between gap-4 py-2 border-b border-border/30 last:border-0"
          >
            {Array.from({ length: columns }).map((_, cIdx) => (
              <Skeleton key={cIdx} className={`h-8 rounded-md ${cIdx === 0 ? "w-48" : "w-24"}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
