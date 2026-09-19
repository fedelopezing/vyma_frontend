"use client";

import { useTransition, ReactNode } from "react";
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
import { Trash2 } from "lucide-react";
import { deletePosition } from "../_actions/delete-position";

interface DeletePositionDialogProps {
  positionId: number;
  positionName: string;
  trigger?: ReactNode;
}

export function DeletePositionDialog({
  positionId,
  positionName,
  trigger,
}: DeletePositionDialogProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deletePosition(positionId);
      if (result.success) {
        toast.success(`El cargo "${positionName}" fue eliminado correctamente`);
        await queryClient.invalidateQueries({ queryKey: ["positions"] });
        router.refresh();
      } else {
        if (result.statusCode === 409) {
          toast.error(
            `No se puede eliminar "${positionName}" porque tiene colaboradores asignados en el equipo. Puedes editarlo para desactivarlo.`,
            { autoClose: 6000 },
          );
        } else {
          toast.error(result.error ?? "Error al eliminar el cargo");
        }
      }
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {trigger ? (
          trigger
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            title="Eliminar cargo"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar el cargo &quot;{positionName}&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción eliminará el cargo del catálogo de la organización. Si el cargo está
            asignado a uno o más colaboradores de tu equipo, la eliminación será bloqueada para
            preservar la integridad del legajo. En ese caso, puedes editarlo y marcarlo como
            inactivo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
          >
            {isPending ? "Eliminando..." : "Confirmar eliminación"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
