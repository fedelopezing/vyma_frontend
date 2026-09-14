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
import { deleteClient } from "../_actions/delete-client";

interface Props {
  clientId: string;
  clientName: string;
  trigger?: ReactNode;
}

export function DeleteClientDialog({ clientId, clientName, trigger }: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteClient(clientId);
      if (result.success) {
        toast.success(`${clientName} fue eliminado correctamente`);
        await queryClient.invalidateQueries({ queryKey: ["clients"] });
        router.refresh();
        router.push("/clientes");
      } else {
        toast.error(result.error ?? "Error al eliminar el cliente");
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
            title="Eliminar cliente"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar a {clientName}</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción realiza una eliminación lógica del cliente. El registro quedará desactivado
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
