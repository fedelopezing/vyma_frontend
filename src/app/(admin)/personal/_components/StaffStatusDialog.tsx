"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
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

export function StaffStatusDialog({ staffId, currentStatus, staffName, trigger }: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const form = useForm<UpdateStaffStatusFormData>({
    resolver: zodResolver(UpdateStaffStatusSchema),
    defaultValues: {
      status: currentStatus,
    },
  });

  const onSubmit = (data: UpdateStaffStatusFormData) => {
    startTransition(async () => {
      const result = await updateStaffStatus(staffId, data);
      if (result.success) {
        toast.success(`Estado de ${staffName} actualizado a ${data.status}`);
        router.refresh(); // Or redirect if needed
      } else {
        toast.error(result.error ?? "Error al actualizar el estado");
      }
    });
  };

  return (
    <Dialog>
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
