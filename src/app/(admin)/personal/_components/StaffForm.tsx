"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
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
import { PlacesAutocomplete } from "@/components/ui/places-autocomplete";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { StaffMemberSchema, type StaffMemberFormData } from "../_types";
import { createStaff } from "../_actions/create-staff";
import { updateStaff } from "../_actions/update-staff";
import { StaffGender, ContractType, PaymentType } from "@/@core";
import { formatNumberWithDots, parseFormattedNumber } from "../_lib/formatters";

interface Props {
  defaultValues?: Partial<StaffMemberFormData>;
  staffId?: number;
}

export function StaffForm({ defaultValues, staffId }: Props) {
  const router = useRouter();

  const form = useForm<StaffMemberFormData>({
    resolver: zodResolver(StaffMemberSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      nationalId: "",
      gender: StaffGender.OTHER,
      phone: "",
      email: "",
      address: "",
      birthDate: "",
      position: "Personal de Limpieza",
      contractType: ContractType.FULL_TIME,
      hireDate: "",
      assignedLocation: "",
      baseSalary: 0,
      paymentType: PaymentType.MONTHLY,
      hasIpsCoverage: true,
      hourlyRate: undefined,
      bankName: "",
      bankAccountNumber: "",
      ...defaultValues,
    },
  });

  const onSubmit = async (data: StaffMemberFormData) => {
    const payload: StaffMemberFormData = {
      ...data,
      phone: data.phone?.trim() || undefined,
      email: data.email?.trim() || undefined,
      address: data.address?.trim() || undefined,
      birthDate: data.birthDate?.trim() || undefined,
      terminationDate: data.terminationDate?.trim() || undefined,
      assignedLocation: data.assignedLocation?.trim() || undefined,
      bankName: data.bankName?.trim() || undefined,
      bankAccountNumber: data.bankAccountNumber?.trim() || undefined,
    };

    const result = staffId ? await updateStaff(staffId, payload) : await createStaff(payload);

    if (result.success) {
      toast.success(`Colaborador ${staffId ? "actualizado" : "creado"} correctamente`);
      router.push("/personal");
    } else {
      toast.error(result.error ?? "Error al guardar los datos");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Tabs defaultValue="personales" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personales">Datos Personales</TabsTrigger>
            <TabsTrigger value="laborales">Datos Laborales</TabsTrigger>
            <TabsTrigger value="salario">Salario & Banco</TabsTrigger>
          </TabsList>

          <TabsContent value="personales" className="space-y-4 p-4 border rounded-md mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombres *</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value ?? ""} />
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
                      <Input {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="nationalId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cédula de Identidad *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        placeholder="Ej: 4.987.654"
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^\d.]/g, "");
                          field.onChange(val);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Género</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={StaffGender.MALE}>Masculino</SelectItem>
                        <SelectItem value={StaffGender.FEMALE}>Femenino</SelectItem>
                        <SelectItem value={StaffGender.OTHER}>Otro</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value || ""}
                        placeholder="Ej: +595 982 111333"
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^\d\s+-]/g, "");
                          field.onChange(val);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="col-span-1 md:col-span-2">
                    <FormLabel>Dirección</FormLabel>
                    <FormControl>
                      <PlacesAutocomplete
                        placeholder="Buscar calle, avenida, ciudad..."
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="birthDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Nacimiento</FormLabel>
                    <FormControl>
                      <DateInput {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>

          <TabsContent value="laborales" className="space-y-4 p-4 border rounded-md mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="position"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cargo *</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contractType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Contrato</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={ContractType.FULL_TIME}>Tiempo Completo</SelectItem>
                        <SelectItem value={ContractType.PART_TIME}>Medio Tiempo</SelectItem>
                        <SelectItem value={ContractType.CASUAL}>Ocasional / Eventual</SelectItem>
                        <SelectItem value={ContractType.CONTRACTOR}>
                          Contratista / Servicios
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="hireDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Ingreso *</FormLabel>
                    <FormControl>
                      <DateInput {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="assignedLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sucursal Asignada</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>

          <TabsContent value="salario" className="space-y-4 p-4 border rounded-md mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="baseSalary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Salario Base *</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Ej: 3.000.000"
                        value={formatNumberWithDots(field.value)}
                        onChange={(e) => {
                          const parsed = parseFormattedNumber(e.target.value);
                          field.onChange(parsed);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="paymentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Pago</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={PaymentType.MONTHLY}>Mensual</SelectItem>
                        <SelectItem value={PaymentType.BIWEEKLY}>Quincenal</SelectItem>
                        <SelectItem value={PaymentType.HOURLY}>Por Hora</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="hasIpsCoverage"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Cobertura IPS</FormLabel>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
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
                        placeholder="Ej: 25.000"
                        value={formatNumberWithDots(field.value)}
                        onChange={(e) => {
                          const parsed = parseFormattedNumber(e.target.value);
                          field.onChange(parsed);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bankName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Banco</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bankAccountNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de Cuenta</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-4 mt-6">
          <Button variant="outline" type="button" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Guardando..." : "Guardar Colaborador"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
