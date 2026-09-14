"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RepresentativeRole, DocumentType } from "@/@core";
import { RepresentativeSchema, type RepresentativeFormData } from "../_types";
import { createRepresentative } from "../_actions/create-representative";
import { updateRepresentative } from "../_actions/update-representative";
import { Loader2 } from "lucide-react";

interface RepresentativeFormProps {
  clientId: string;
  initialData?: RepresentativeFormData & { id: string };
}

export function RepresentativeForm({ clientId, initialData }: RepresentativeFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<RepresentativeFormData>({
    resolver: zodResolver(RepresentativeSchema),
    defaultValues: initialData || {
      firstName: "",
      lastName: "",
      documentType: DocumentType.CEDULA_PY,
      documentNumber: "",
      nationality: "",
      gender: "",
      maritalStatus: "",
      role: RepresentativeRole.PROPIETARIO,
      profession: "",
      professionalRegistrationNumber: "",
      roleStartDate: "",
      roleEndDate: "",
    },
  });

  const onSubmit = async (data: RepresentativeFormData) => {
    try {
      let result;
      if (initialData?.id) {
        result = await updateRepresentative(clientId, initialData.id, data);
      } else {
        result = await createRepresentative(clientId, data);
      }

      if (result.success) {
        toast.success(
          initialData ? "Representante actualizado" : "Representante agregado exitosamente",
        );
        await queryClient.invalidateQueries({
          queryKey: ["clients", clientId, "representatives"],
        });
        router.push(`/clientes/${clientId}`);
        router.refresh();
      } else {
        toast.error(result.error || "Ocurrió un error al guardar el representante");
      }
    } catch {
      toast.error("Ocurrió un error inesperado");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombres *</FormLabel>
                <FormControl>
                  <Input placeholder="Juan..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Apellidos *</FormLabel>
                <FormControl>
                  <Input placeholder="Pérez..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="documentType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Documento *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={DocumentType.CEDULA_PY}>Cédula PY</SelectItem>
                    <SelectItem value={DocumentType.PASAPORTE}>Pasaporte</SelectItem>
                    <SelectItem value={DocumentType.RUC}>RUC</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="documentNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Número de Documento *</FormLabel>
                <FormControl>
                  <Input placeholder="1234567..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rol / Cargo *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={RepresentativeRole.PROPIETARIO}>Propietario</SelectItem>
                    <SelectItem value={RepresentativeRole.GERENTE}>Gerente</SelectItem>
                    <SelectItem value={RepresentativeRole.SOCIO}>Socio</SelectItem>
                    <SelectItem value={RepresentativeRole.APODERADO}>Apoderado</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="profession"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Profesión</FormLabel>
                <FormControl>
                  <Input placeholder="Ingeniero, Abogado..." {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end space-x-4 pt-4 border-t">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push(`/clientes/${clientId}`)}
            disabled={form.formState.isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Guardar Cambios" : "Agregar Representante"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
