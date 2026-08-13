"use client";

import { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ClientType, TaxCondition, BusinessForm } from "@/@core";
import { ClientSchema, type ClientFormData } from "../_types";
import { createClient } from "../_actions/create-client";
import { updateClient } from "../_actions/update-client";
import { Loader2 } from "lucide-react";

interface ClientFormProps {
  initialData?: ClientFormData & { id: string };
}

export function ClientForm({ initialData }: ClientFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("fiscal");

  const form = useForm<ClientFormData>({
    resolver: zodResolver(ClientSchema),
    defaultValues: initialData || {
      clientType: ClientType.PERSONA_JURIDICA,
      ruc: "",
      businessName: "",
      fantasyName: "",
      taxCondition: TaxCondition.IVA_10,
      businessForm: BusinessForm.SA,
      firstName: "",
      lastName: "",
      birthDate: "",
      emailPrimary: "",
      emailSecondary: "",
      phone: "",
      fiscalDepartment: "",
      fiscalDistrict: "",
      fiscalLocality: "",
      fiscalNeighborhood: "",
      fiscalAddress: "",
    },
  });

  const clientType = form.watch("clientType");

  const onSubmit = async (data: ClientFormData) => {
    try {
      let result;
      if (initialData?.id) {
        result = await updateClient(initialData.id, data);
      } else {
        result = await createClient(data);
      }

      if (result.success) {
        toast.success(
          initialData ? "Cliente actualizado correctamente" : "Cliente creado correctamente",
        );
        router.push("/clientes");
      } else {
        toast.error(result.error || "Ocurrió un error al guardar el cliente");
      }
    } catch {
      toast.error("Ocurrió un error inesperado");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="fiscal">Datos Fiscales</TabsTrigger>
            <TabsTrigger value="contacto">Contacto</TabsTrigger>
            <TabsTrigger value="domicilio">Domicilio Fiscal</TabsTrigger>
          </TabsList>

          {/* TAB 1: Datos Fiscales */}
          <TabsContent value="fiscal" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Tipo de Cliente</CardTitle>
                <CardDescription>
                  Selecciona si el cliente es una empresa (Persona Jurídica) o un individuo (Persona
                  Física)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="clientType"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-1 sm:flex-row sm:space-x-4 sm:space-y-0"
                        >
                          <FormItem className="flex items-center space-x-3 space-y-0 border rounded-md p-4">
                            <FormControl>
                              <RadioGroupItem value={ClientType.PERSONA_JURIDICA} />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer w-full">
                              Persona Jurídica
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0 border rounded-md p-4">
                            <FormControl>
                              <RadioGroupItem value={ClientType.PERSONA_FISICA} />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer w-full">
                              Persona Física
                            </FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Identidad Fiscal</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {clientType === ClientType.PERSONA_FISICA ? (
                  <>
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombres *</FormLabel>
                          <FormControl>
                            <Input placeholder="Juan Pérez" {...field} value={field.value || ""} />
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
                            <Input placeholder="García" {...field} value={field.value || ""} />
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
                            <Input type="date" {...field} value={field.value || ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                ) : (
                  <>
                    <FormField
                      control={form.control}
                      name="businessName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Razón Social *</FormLabel>
                          <FormControl>
                            <Input placeholder="ACME S.A." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="businessForm"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Forma Societaria</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value || undefined}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value={BusinessForm.SA}>S.A.</SelectItem>
                              <SelectItem value={BusinessForm.SRL}>S.R.L.</SelectItem>
                              <SelectItem value={BusinessForm.SUCURSAL_EXT}>
                                Sucursal Extranjera
                              </SelectItem>
                              <SelectItem value={BusinessForm.SIMPLE}>EAS / Simple</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}

                <FormField
                  control={form.control}
                  name="ruc"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>RUC *</FormLabel>
                      <FormControl>
                        <Input placeholder="80012345-6" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="fantasyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de Fantasía</FormLabel>
                      <FormControl>
                        <Input placeholder="Opcional..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="taxCondition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Condición IVA *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={TaxCondition.IVA_10}>IVA 10%</SelectItem>
                          <SelectItem value={TaxCondition.IVA_5}>IVA 5%</SelectItem>
                          <SelectItem value={TaxCondition.EXENTO}>Exento</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="button" onClick={() => setActiveTab("contacto")}>
                Siguiente: Contacto
              </Button>
            </div>
          </TabsContent>

          {/* TAB 2: Contacto */}
          <TabsContent value="contacto" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Información de Contacto</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="emailPrimary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Principal</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="contacto@empresa.com"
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
                  name="emailSecondary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Secundario</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Opcional..."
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
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teléfono</FormLabel>
                      <FormControl>
                        <Input placeholder="+595 981 123456" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setActiveTab("fiscal")}>
                Atrás
              </Button>
              <Button type="button" onClick={() => setActiveTab("domicilio")}>
                Siguiente: Domicilio
              </Button>
            </div>
          </TabsContent>

          {/* TAB 3: Domicilio Fiscal */}
          <TabsContent value="domicilio" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Domicilio Fiscal</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="fiscalDepartment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Departamento</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Asunción, Central..."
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
                  name="fiscalDistrict"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Distrito</FormLabel>
                      <FormControl>
                        <Input placeholder="Asunción..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="fiscalNeighborhood"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Barrio</FormLabel>
                      <FormControl>
                        <Input placeholder="Villa Morra..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="fiscalAddress"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Dirección Exacta</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Av. Mariscal López 1234..."
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={() => setActiveTab("contacto")}>
                Atrás
              </Button>
              <div className="space-x-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => router.push("/clientes")}
                  disabled={form.formState.isSubmitting}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {initialData ? "Guardar Cambios" : "Crear Cliente"}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </form>
    </Form>
  );
}
