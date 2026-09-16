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
import { deleteService } from "../_actions/delete-service";

interface Props {
  serviceId: string;
  serviceName: string;
  trigger?: ReactNode;
}

export function DeleteServiceDialog({ serviceId, serviceName, trigger }: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteService(serviceId);
      if (result.success) {
        toast.success(`El servicio "${serviceName}" fue eliminado correctamente`);
        await queryClient.invalidateQueries({ queryKey: ["services"] });
        router.refresh();
      } else {
        if (result.statusCode === 409) {
          toast.error(
            `No se puede eliminar "${serviceName}" porque está vinculado a contratos o agendamientos. Puedes editarlo para desactivarlo.`,
            { autoClose: 6000 },
          );
        } else {
          toast.error(result.error ?? "Error al eliminar el servicio");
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
            title="Eliminar servicio"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar el servicio &quot;{serviceName}&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción eliminará el servicio del catálogo. Si el servicio está vinculado a contratos
            vigentes o agendamientos, la operación será bloqueada para preservar la integridad de los
            datos. En ese caso, se recomienda desactivar el servicio en su lugar.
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
