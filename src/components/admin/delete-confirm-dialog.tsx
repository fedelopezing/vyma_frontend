"use client";

import { useState, useTransition } from "react";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";

export interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: string;
  entityName?: string;
  title: string;
  onConfirm: (id: string) => Promise<{ success: boolean; error?: string }>;
  queryKeyToInvalidate?: string[];
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  id,
  entityName = "el registro",
  title,
  onConfirm,
  queryKeyToInvalidate,
}: DeleteConfirmDialogProps) {
  const [isPending, startTransition] = useTransition();
  const queryClient = useQueryClient();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    startTransition(async () => {
      try {
        const result = await onConfirm(id);
        if (result.success) {
          toast.success(`${entityName} se ha eliminado correctamente.`);
          if (queryKeyToInvalidate) {
            queryClient.invalidateQueries({ queryKey: queryKeyToInvalidate });
          }
          onOpenChange(false);
        } else {
          toast.error(result.error || `Error al eliminar ${entityName}.`);
        }
      } catch {
        toast.error(`Ocurrió un error inesperado al eliminar ${entityName}.`);
      } finally {
        setIsDeleting(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !isDeleting && !isPending && onOpenChange(val)}>
      <DialogContent className="sm:max-w-[425px] overflow-hidden p-0 border-border/40 shadow-xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-destructive/80" />
        <div className="p-6">
          <DialogHeader className="gap-2 sm:text-left text-center">
            <div className="mx-auto sm:mx-0 flex items-center justify-center w-12 h-12 rounded-full bg-destructive/10 mb-2">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            <DialogTitle className="text-xl font-semibold">¿Eliminar {entityName}?</DialogTitle>
            <DialogDescription className="text-base text-muted-foreground mt-2">
              Estás a punto de eliminar permanentemente:
              <br />
              <strong className="text-foreground font-semibold mt-1 block px-3 py-2 bg-muted rounded-md text-sm border border-border/50">
                {title}
              </strong>
            </DialogDescription>
            <p className="text-sm text-destructive font-medium mt-2">
              Esta acción no se puede deshacer.
            </p>
          </DialogHeader>
        </div>
        <DialogFooter className="bg-muted/30 px-6 py-4 border-t border-border/40 gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting || isPending}
            className="rounded-full shadow-sm"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting || isPending}
            className="rounded-full shadow-sm hover:shadow-md transition-all active:scale-95"
          >
            {isDeleting || isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-2 h-4 w-4" />
            )}
            Sí, eliminar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
