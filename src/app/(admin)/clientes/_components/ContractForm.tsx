"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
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
import { DateInput } from "@/components/ui/date-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ClientContractType, ContractStatus } from "@/@core";
import { ClientContractSchema, type ClientContractFormData } from "../_types";
import { createContract } from "../_actions/create-contract";
import { updateContract } from "../_actions/update-contract";
import { Loader2 } from "lucide-react";

interface ContractFormProps {
  clientId: string;
  establishmentId: string;
  initialData?: ClientContractFormData & { id: string };
}

export function ContractForm({ clientId, establishmentId, initialData }: ContractFormProps) {
  const router = useRouter();

  const form = useForm<ClientContractFormData>({
    resolver: zodResolver(ClientContractSchema),
    defaultValues: initialData || {
      contractType: ClientContractType.ABONO_FIJO,
      status: ContractStatus.ACTIVO,
      monthlyAmount: 0,
      currency: "PYG",
      hoursBundleTotal: undefined,
      hourlyRate: undefined,
      startDate: new Date().toISOString().split("T")[0],
      endDate: undefined,
      notes: "",
    },
  });

  const contractType = form.watch("contractType");

  const onSubmit = async (data: ClientContractFormData) => {
    try {
      let result;
      if (initialData?.id) {
        result = await updateContract(clientId, establishmentId, initialData.id, data);
      } else {
        result = await createContract(clientId, establishmentId, data);
      }

      if (result.success) {
        toast.success(initialData ? "Contrato actualizado" : "Contrato creado exitosamente");
        router.push(`/clientes/${clientId}/establecimientos/${establishmentId}`);
      } else {
        toast.error(result.error || "Ocurrió un error al guardar el contrato");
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
            name="contractType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Contrato *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={ClientContractType.ABONO_FIJO}>Abono Fijo</SelectItem>
                    <SelectItem value={ClientContractType.BOLSA_HORAS}>Bolsa de Horas</SelectItem>
                    <SelectItem value={ClientContractType.EVENTO_ADICIONAL}>
                      Evento Adicional
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={ContractStatus.ACTIVO}>Activo</SelectItem>
                    <SelectItem value={ContractStatus.VENCIDO}>Vencido</SelectItem>
                    <SelectItem value={ContractStatus.RENOVANDO}>Renovando</SelectItem>
                    <SelectItem value={ContractStatus.CANCELADO}>Cancelado</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="monthlyAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monto Mensual *</FormLabel>
                <div className="flex gap-2">
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field: currencyField }) => (
                      <Select
                        onValueChange={currencyField.onChange}
                        defaultValue={currencyField.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-[100px]">
                            <SelectValue placeholder="PYG" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PYG">PYG</SelectItem>
                          <SelectItem value="USD">USD</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FormControl>
                    <Input type="number" className="flex-1" placeholder="5000000" {...field} />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {contractType === ClientContractType.BOLSA_HORAS && (
            <>
              <FormField
                control={form.control}
                name="hoursBundleTotal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total de Horas</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="40" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="hourlyRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tarifa por Hora</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="100000"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}

          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fecha de Inicio *</FormLabel>
                <FormControl>
                  <DateInput
                    {...field}
                    value={field.value || ""}
                    placeholder="Seleccionar fecha de inicio"
                    fromYear={2015}
                    toYear={new Date().getFullYear() + 5}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fecha de Fin</FormLabel>
                <FormControl>
                  <DateInput
                    {...field}
                    value={field.value || ""}
                    placeholder="Seleccionar fecha de fin"
                    fromYear={2015}
                    toYear={new Date().getFullYear() + 10}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Notas / Observaciones</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Condiciones especiales, SLA, etc."
                    className="resize-none"
                    {...field}
                    value={field.value || ""}
                  />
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
            onClick={() => router.push(`/clientes/${clientId}/establecimientos/${establishmentId}`)}
            disabled={form.formState.isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Guardar Cambios" : "Crear Contrato"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
