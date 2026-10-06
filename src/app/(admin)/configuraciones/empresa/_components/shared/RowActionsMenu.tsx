"use client";

import React from "react";
import { MoreHorizontal, Eye, Edit2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface RowActionsMenuProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  viewLabel?: string;
  editLabel?: string;
  deleteLabel?: string;
  extraActions?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
}

export const RowActionsMenu: React.FC<RowActionsMenuProps> = ({
  onView,
  onEdit,
  onDelete,
  viewLabel = "Ver detalles",
  editLabel = "Editar",
  deleteLabel = "Eliminar",
  extraActions,
  ariaLabel = "Acciones de fila",
  className,
}) => {
  // Pushes modal opening to the next event loop tick so Radix DropdownMenu
  // can dismiss and cleanly unmount its DismissableLayer without freezing the page
  const handleAction = (callback?: () => void) => {
    if (!callback) return;
    setTimeout(() => {
      callback();
    }, 0);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={ariaLabel}
          className={cn(
            "h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors",
            className
          )}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {onView && (
          <DropdownMenuItem
            onSelect={() => handleAction(onView)}
            className="gap-2 cursor-pointer"
          >
            <Eye className="h-4 w-4 text-muted-foreground" />
            <span>{viewLabel}</span>
          </DropdownMenuItem>
        )}
        {onEdit && (
          <DropdownMenuItem
            onSelect={() => handleAction(onEdit)}
            className="gap-2 cursor-pointer"
          >
            <Edit2 className="h-4 w-4 text-muted-foreground" />
            <span>{editLabel}</span>
          </DropdownMenuItem>
        )}
        {extraActions}
        {onDelete && (
          <>
            {(onView || onEdit || extraActions) && <DropdownMenuSeparator />}
            <DropdownMenuItem
              onSelect={() => handleAction(onDelete)}
              className="gap-2 text-destructive focus:text-destructive cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>{deleteLabel}</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
