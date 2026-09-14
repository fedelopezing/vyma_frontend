"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";
import { deleteEstablishment } from "../_actions/delete-establishment";

interface Props {
  clientId: string;
  estId: string;
  estName: string;
}

export function DeleteEstablishmentDialog({ clientId, estId, estName }: Props) {
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteEstablishment(clientId, estId);
      if (!result.success) {
        toast.error(result.error || "Ocurrió un error al eliminar el establecimiento");
      } else {
        toast.success("Establecimiento eliminado correctamente");
        await queryClient.invalidateQueries({ queryKey: ["clients"] });
        router.refresh();
        setOpen(false);
      }
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
          title={`Eliminar sede ${estName}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <AlertDialogTitle className="text-lg font-semibold text-foreground">
              ¿Eliminar establecimiento?
            </AlertDialogTitle>
          </div>

          <div className="bg-muted/50 border border-border/60 rounded-lg p-3 text-sm">
            <p className="text-xs text-muted-foreground mb-0.5">Establecimiento a eliminar:</p>
            <p className="font-semibold text-foreground truncate">{estName}</p>
          </div>

          <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Esta acción es irreversible. Se eliminará el registro de la sede física y se desvincularán
            los contratos y personal asociados a esta ubicación.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-4 gap-2 sm:gap-0">
          <AlertDialogCancel disabled={isPending} className="text-xs">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs font-semibold gap-1.5"
          >
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isPending ? "Eliminando..." : "Sí, eliminar sede"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
