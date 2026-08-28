"use client";

import { useState, useTransition } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { NewsStatus } from "@/@core/types/news.types";
import { toggleNewsStatus } from "../_actions/toggle-news-status";
import { STATUS_CONFIG } from "../_lib/constants";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface StatusToggleBadgeProps {
  id: string;
  status: NewsStatus;
  title: string;
}

export function StatusToggleBadge({ id, status, title }: StatusToggleBadgeProps) {
  const [optimisticStatus, setOptimisticStatus] = useState<NewsStatus>(status);
  const [isPending, startTransition] = useTransition();
  const queryClient = useQueryClient();

  const config = STATUS_CONFIG[optimisticStatus];

  function handleSelect(newStatus: NewsStatus) {
    if (newStatus === optimisticStatus || isPending) return;

    const previousStatus = optimisticStatus;

    // Optimistic update immediately
    setOptimisticStatus(newStatus);

    startTransition(async () => {
      const result = await toggleNewsStatus(id, newStatus);

      if (result.success) {
        toast.success(`"${title}" ahora está ${STATUS_CONFIG[newStatus].label.toLowerCase()}`);
        // Invalidate list query so stats banner / count refresh
        queryClient.invalidateQueries({ queryKey: ["news"] });
      } else {
        // Rollback on failure
        setOptimisticStatus(previousStatus);
        toast.error(
          "error" in result
            ? (result.error ?? "Error al cambiar el estado")
            : "Error al cambiar el estado",
        );
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          disabled={isPending}
          className={cn(
            "flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
            "transition-all duration-200 ease-in-out cursor-pointer",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
            "disabled:cursor-not-allowed disabled:opacity-60",
            config.className,
          )}
          title="Cambiar estado"
        >
          {isPending ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", config.dotClass)} />
          )}
          {config.label}
          <ChevronDown className="w-2.5 h-2.5 opacity-60" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-36 p-1">
        {(Object.keys(STATUS_CONFIG) as NewsStatus[]).map((s) => {
          const cfg = STATUS_CONFIG[s];
          const SIcon = cfg.icon;
          const isActive = s === optimisticStatus;

          return (
            <DropdownMenuItem
              key={s}
              onSelect={() => handleSelect(s)}
              disabled={isActive}
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs cursor-pointer",
                "transition-colors duration-150",
                isActive && "opacity-50 cursor-default",
              )}
            >
              <SIcon className="w-3.5 h-3.5 flex-shrink-0" />
              {cfg.label}
              {isActive && (
                <span className="ml-auto text-[10px] text-muted-foreground">actual</span>
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
