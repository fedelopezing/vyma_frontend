"use client";

import { useState } from "react";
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
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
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
import { formatNumberWithDots, parseFormattedNumber } from "@/lib";
import { Loader2, FileText, Trash2, ExternalLink } from "lucide-react";

interface ContractFormProps {
  clientId: string;
  establishmentId: string;
  initialData?: ClientContractFormData & {
    id: string;
    fileUrl?: string;
    fileName?: string;
  };
}

export function ContractForm({ clientId, establishmentId, initialData }: ContractFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [fileRemoved, setFileRemoved] = useState(false);

  const form = useForm<ClientContractFormData>({
    resolver: zodResolver(ClientContractSchema),
    defaultValues: initialData
      ? {
        ...initialData,
        removeFile: false,
      }
      : {
        contractType: ClientContractType.ABONO_FIJO,
        status: ContractStatus.ACTIVO,
        monthlyAmount: 0,
        currency: "PYG",
        hoursBundleTotal: undefined,
        hourlyRate: undefined,
        startDate: new Date().toISOString().split("T")[0],
        endDate: undefined,
        notes: "",
        removeFile: false,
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
        await queryClient.invalidateQueries({
          queryKey: ["clients", clientId, "establishments", establishmentId, "contracts"],
        });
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
                    <Input
                      type="text"
                      inputMode="numeric"
                      className="flex-1 font-mono"
                      placeholder="Ej: 5.000.000"
                      value={
                        field.value !== undefined && field.value !== null
                          ? formatNumberWithDots(field.value)
                          : ""
                      }
                      onChange={(e) => {
                        const parsed = parseFormattedNumber(e.target.value);
                        field.onChange(parsed);
                      }}
                    />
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
                      <Input
                        type="text"
                        inputMode="numeric"
                        placeholder="Ej: 40"
                        value={
                          field.value !== undefined && field.value !== null
                            ? String(field.value)
                            : ""
                        }
                        onChange={(e) => {
                          const clean = e.target.value.replace(/\D/g, "");
                          field.onChange(clean === "" ? undefined : Number(clean));
                        }}
                      />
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
                        type="text"
                        inputMode="numeric"
                        className="font-mono"
                        placeholder="Ej: 100.000"
                        value={
                          field.value !== undefined && field.value !== null
                            ? formatNumberWithDots(field.value)
                            : ""
                        }
                        onChange={(e) => {
                          const parsed = parseFormattedNumber(e.target.value);
                          field.onChange(e.target.value === "" ? undefined : parsed);
                        }}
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
                  <DatePicker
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
                  <DatePicker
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

          {/* Adjuntar y Gestionar PDF */}
          <div className="md:col-span-2 space-y-3">
            <Label className="text-sm font-medium leading-none text-foreground">
              Documento del Contrato (PDF)
            </Label>

            {/* Archivo existente */}
            {initialData?.fileUrl && !fileRemoved && (
              <div className="flex items-center justify-between p-3.5 bg-muted/40 rounded-lg border border-border/70">
                <div className="flex items-center space-x-3 overflow-hidden">
                  <div className="p-2 bg-primary/10 rounded-md text-primary">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <p className="text-sm font-medium leading-none truncate">
                      {initialData.fileName || "Contrato firmado.pdf"}
                    </p>
                    <a
                      href={initialData.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={initialData.fileName || "Contrato firmado.pdf"}
                      className="text-xs text-primary hover:underline flex items-center gap-1 mt-1 font-normal"
                    >
                      Ver documento <ExternalLink className="w-3 h-3 inline" />
                    </a>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setFileRemoved(true);
                    form.setValue("removeFile", true);
                  }}
                  className="shrink-0 h-8 gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar PDF
                </Button>
              </div>
            )}

            {/* Subir nuevo archivo / Reemplazar */}
            {(!initialData?.fileUrl || fileRemoved) && (
              <FormField
                control={form.control}
                name="file"
                render={({ field: { onChange, onBlur, name, ref } }) => (
                  <FormItem>
                    <FormControl>
                      <div className="flex items-center gap-3">
                        <Input
                          type="file"
                          name={name}
                          ref={ref}
                          onBlur={onBlur}
                          accept="application/pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) {
                              onChange(undefined);
                              return;
                            }

                            // Validación de formato PDF
                            if (
                              file.type !== "application/pdf" &&
                              !file.name.toLowerCase().endsWith(".pdf")
                            ) {
                              toast.error("Formato inválido: Solo se admiten documentos en formato PDF.");
                              e.target.value = "";
                              onChange(undefined);
                              return;
                            }

                            // Validación de tamaño máximo (5MB) en Toastify
                            const MAX_SIZE_BYTES = 5 * 1024 * 1024;
                            if (file.size > MAX_SIZE_BYTES) {
                              const actualMb = (file.size / (1024 * 1024)).toFixed(2);
                              toast.error(
                                `El archivo "${file.name}" pesa ${actualMb} MB y supera el tamaño máximo permitido de 5 MB.`,
                              );
                              e.target.value = "";
                              onChange(undefined);
                              return;
                            }

                            const actualMb = (file.size / (1024 * 1024)).toFixed(2);
                            toast.info(`Archivo "${file.name}" (${actualMb} MB) seleccionado.`);
                            onChange(file);
                          }}
                          className="cursor-pointer file:cursor-pointer file:text-primary file:font-semibold"
                        />
                      </div>
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      Formato permitido: <strong>PDF</strong> (máximo 5MB).
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>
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
