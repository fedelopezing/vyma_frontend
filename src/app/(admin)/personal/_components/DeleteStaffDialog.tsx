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
import { deleteStaff } from "../_actions/delete-staff";

interface Props {
  staffId: number;
  staffName: string;
  trigger?: ReactNode;
}

export function DeleteStaffDialog({ staffId, staffName, trigger }: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteStaff(staffId);
      if (result.success) {
        toast.success(`${staffName} fue eliminado correctamente`);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["staff"] }),
          queryClient.invalidateQueries({ queryKey: ["clients"] }),
          queryClient.invalidateQueries({ queryKey: ["all-establishments"] }),
        ]);
        router.refresh();
        router.push("/personal");
      } else {
        const errorMsg =
          "error" in result && typeof result.error === "string"
            ? result.error
            : "Error al eliminar el colaborador";
        toast.error(errorMsg);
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
            title="Eliminar colaborador"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar a {staffName}</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción realizará una eliminación lógica del legajo. El registro quedará desactivado
            pero no será borrado permanentemente de la base de datos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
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
