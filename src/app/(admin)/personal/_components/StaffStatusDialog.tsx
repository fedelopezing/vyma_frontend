"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { StaffStatus } from "@/@core";
import { UpdateStaffStatusSchema, type UpdateStaffStatusFormData } from "../_types";
import { updateStaffStatus } from "../_actions/update-staff-status";

interface Props {
  staffId: number;
  currentStatus: StaffStatus;
  staffName: string;
  trigger?: React.ReactNode;
}

const statusLabels: Record<StaffStatus, string> = {
  [StaffStatus.ACTIVE]: "Activo",
  [StaffStatus.INACTIVE]: "Inactivo",
  [StaffStatus.ON_LEAVE]: "De Licencia",
  [StaffStatus.TERMINATED]: "Desvinculado",
};

export function StaffStatusDialog({ staffId, currentStatus, staffName, trigger }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<UpdateStaffStatusFormData>({
    resolver: zodResolver(UpdateStaffStatusSchema),
    defaultValues: {
      status: currentStatus,
    },
  });

  useEffect(() => {
    form.reset({ status: currentStatus });
  }, [currentStatus, form, open]);

  const onSubmit = (data: UpdateStaffStatusFormData) => {
    startTransition(async () => {
      const result = await updateStaffStatus(staffId, data);
      if (result.success) {
        toast.success(
          `Estado de ${staffName} actualizado a ${statusLabels[data.status] ?? data.status}`,
        );
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["staff"] }),
          queryClient.invalidateQueries({ queryKey: ["clients"] }),
          queryClient.invalidateQueries({ queryKey: ["all-establishments"] }),
        ]);
        setOpen(false);
        router.refresh();
      } else {
        const errorMsg =
          "error" in result && typeof result.error === "string"
            ? result.error
            : "errors" in result && result.errors?.status?.[0]
              ? result.errors.status[0]
              : "Error al actualizar el estado";
        toast.error(errorMsg);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ? (
          trigger
        ) : (
          <Button variant="outline" size="sm">
            Cambiar Estado
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cambiar Estado de {staffName}</DialogTitle>
          <DialogDescription>
            Selecciona el nuevo estado laboral para este colaborador.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un estado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={StaffStatus.ACTIVE}>Activo</SelectItem>
                      <SelectItem value={StaffStatus.INACTIVE}>Inactivo</SelectItem>
                      <SelectItem value={StaffStatus.ON_LEAVE}>De Licencia</SelectItem>
                      <SelectItem value={StaffStatus.TERMINATED}>Desvinculado</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end space-x-2">
              <Button type="submit" disabled={isPending}>
                {isPending ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
