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
  FormDescription,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ClientContractType, ContractStatus } from "@/@core";
import { ClientContractSchema, type ClientContractFormData } from "../_types";
import { createContract } from "../_actions/create-contract";
import { updateContract } from "../_actions/update-contract";
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from "@/lib";
import { Loader2, FileText, Trash2, ExternalLink, CloudUpload, Handshake, DollarSign, Paperclip } from "lucide-react";
import { useActiveServices } from "../_hooks/use-services";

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
  const { data: services, isLoading: isLoadingServices } = useActiveServices();

  const form = useForm<ClientContractFormData>({
    resolver: zodResolver(ClientContractSchema),
    defaultValues: initialData
      ? {
        ...initialData,
        serviceId: initialData.serviceId ?? undefined,
        removeFile: false,
      }
      : {
        serviceId: undefined,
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
        toast.success(initialData ? "Contrato actualizado exitosamente" : "Contrato creado exitosamente");
        await queryClient.invalidateQueries({
          queryKey: ["clients", clientId, "establishments", establishmentId, "contracts"],
        });
        router.push(`/clientes/${clientId}/establecimientos/${establishmentId}`);
      } else {
        toast.error(result.error || "Ocurrió un error al guardar el contrato");
      }
    } catch {
      toast.error("Ocurrió un error inesperado al comunicarse con el servidor");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
        {/* SECCIÓN 1: Configuración Principal */}
        <Card className="border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/20 border-b border-border/40 pb-4">
            <div className="flex items-center gap-2">
              <Handshake className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Acuerdo Comercial</CardTitle>
            </div>
            <CardDescription>
              Define el servicio contratado, el tipo de contrato y los plazos de vigencia.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <FormField
              control={form.control}
              name="serviceId"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel className="text-foreground">Servicio / Plan Base (Catálogo)</FormLabel>
                  <Select
                    onValueChange={(val) => {
                      if (val === "none") {
                        field.onChange(undefined);
                        return;
                      }
                      const numId = Number(val);
                      field.onChange(numId);
                      const selected = services?.find((s) => Number(s.id) === numId);
                      if (selected) {
                        const currentAmount = form.getValues("monthlyAmount");
                        if (!currentAmount || currentAmount === 0) {
                          form.setValue("monthlyAmount", selected.price, { shouldValidate: true });
                        }
                      }
                    }}
                    value={field.value ? String(field.value) : "none"}
                  >
                    <FormControl>
                      <SelectTrigger className="h-11 transition-all duration-200 focus:ring-primary/20">
                        <SelectValue
                          placeholder={
                            isLoadingServices
                              ? "Cargando catálogo..."
                              : "Selecciona un servicio (Opcional)"
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none" className="italic text-muted-foreground">
                        Sin servicio específico (Acuerdo 100% personalizado)
                      </SelectItem>
                      {services?.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)} className="py-2.5 cursor-pointer">
                          <div className="flex items-center justify-between w-full gap-6">
                            <span className="font-medium text-foreground">{s.name}</span>
                            <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded-md">
                              {formatCurrency(s.price, "PYG")}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription className="text-xs">
                    Vincular un servicio autocompletará el precio sugerido en los detalles económicos.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contractType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Contrato *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-11 transition-all duration-200 focus:ring-primary/20">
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
                  <FormLabel>Estado Operativo *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-11 transition-all duration-200 focus:ring-primary/20">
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
              name="startDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="mb-1">Fecha de Inicio *</FormLabel>
                  <FormControl>
                    <DatePicker
                      {...field}
                      value={field.value || ""}
                      placeholder="Seleccionar fecha"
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
                <FormItem className="flex flex-col">
                  <FormLabel className="mb-1">Fecha de Fin (Vencimiento)</FormLabel>
                  <FormControl>
                    <DatePicker
                      {...field}
                      value={field.value || ""}
                      placeholder="Opcional (Indefinido)"
                      fromYear={2015}
                      toYear={new Date().getFullYear() + 10}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* SECCIÓN 2: Detalles Económicos */}
        <Card className="border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/20 border-b border-border/40 pb-4">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Condiciones Económicas</CardTitle>
            </div>
            <CardDescription>
              Establece las tarifas, moneda y límites pactados con el cliente.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            <FormField
              control={form.control}
              name="monthlyAmount"
              render={({ field }) => (
                <FormItem className={contractType === ClientContractType.BOLSA_HORAS ? "md:col-span-2" : "md:col-span-1"}>
                  <FormLabel>Monto Mensual / Fijo *</FormLabel>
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
                            <SelectTrigger className="w-[100px] h-11 bg-muted/30">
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
                        className="flex-1 font-mono text-lg h-11 transition-all duration-200 focus:border-primary focus:ring-primary/20"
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
                  <FormDescription className="text-xs">
                    El valor real facturado mensualmente al establecimiento.
                  </FormDescription>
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
                      <FormLabel>Bolsa Total de Horas</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          inputMode="numeric"
                          className="h-11"
                          placeholder="Ej: 40 horas"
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
                      <FormLabel>Tarifa Excedente por Hora</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          inputMode="numeric"
                          className="h-11 font-mono"
                          placeholder="Ej: 150.000"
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
          </CardContent>
        </Card>

        {/* SECCIÓN 3: Documentos y Notas */}
        <Card className="border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/20 border-b border-border/40 pb-4">
            <div className="flex items-center gap-2">
              <Paperclip className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Documentos y Observaciones</CardTitle>
            </div>
            <CardDescription>
              Adjunta el contrato firmado en PDF e incluye condiciones especiales.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notas Operativas / SLA</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Acuerdos de nivel de servicio, requisitos de acceso, excepciones, etc."
                      className="resize-none min-h-[100px] transition-all duration-200 focus:border-primary focus:ring-primary/20"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">
                Documento Respaldo (PDF)
              </Label>

              {initialData?.fileUrl && !fileRemoved && (
                <div className="group relative flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 rounded-xl border border-border/70 transition-all duration-200">
                  <div className="flex items-center space-x-4 overflow-hidden">
                    <div className="p-3 bg-background shadow-sm rounded-lg text-primary border border-border/50 group-hover:scale-105 transition-transform">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-semibold leading-none truncate mb-1">
                        {initialData.fileName || "Contrato_Firmado.pdf"}
                      </p>
                      <a
                        href={initialData.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1 transition-colors"
                      >
                        Descargar / Ver <ExternalLink className="w-3 h-3 inline" />
                      </a>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFileRemoved(true);
                      form.setValue("removeFile", true);
                    }}
                    className="shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20 gap-1.5 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Quitar
                  </Button>
                </div>
              )}

              {(!initialData?.fileUrl || fileRemoved) && (
                <FormField
                  control={form.control}
                  name="file"
                  render={({ field: { onChange, onBlur, name, ref } }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative border-2 border-dashed border-border/60 hover:border-primary/50 bg-muted/20 hover:bg-muted/40 transition-colors rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer">
                          <CloudUpload className="w-10 h-10 text-muted-foreground mb-3" />
                          <p className="text-sm font-medium text-foreground mb-1">
                            Haz clic para adjuntar el contrato
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Solo archivos <strong>PDF</strong>. Tamaño máximo 5MB.
                          </p>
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
                              if (
                                file.type !== "application/pdf" &&
                                !file.name.toLowerCase().endsWith(".pdf")
                              ) {
                                toast.error("Solo se admiten documentos en formato PDF.");
                                e.target.value = "";
                                onChange(undefined);
                                return;
                              }
                              const MAX_SIZE_BYTES = 5 * 1024 * 1024;
                              if (file.size > MAX_SIZE_BYTES) {
                                toast.error("El archivo supera el límite máximo de 5MB.");
                                e.target.value = "";
                                onChange(undefined);
                                return;
                              }
                              toast.info(`Contrato "${file.name}" adjuntado correctamente.`);
                              onChange(file);
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Acciones Finales */}
        <div className="flex items-center justify-end gap-4 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push(`/clientes/${clientId}/establecimientos/${establishmentId}`)}
            disabled={form.formState.isSubmitting}
            className="hover:bg-muted/50"
          >
            Cancelar
          </Button>
          <Button 
            type="submit" 
            disabled={form.formState.isSubmitting}
            className="min-w-[150px] shadow-sm transition-all duration-200"
          >
            {form.formState.isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : initialData ? (
              "Guardar Cambios"
            ) : (
              "Crear Contrato"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
