"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Loader2, Plus, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { ClientType } from "@/@core";
import { ClientSchema, type ClientFormData } from "../_types";
import { createClient } from "../_actions/create-client";

interface QuickClientSheetProps {
  onSuccess?: (clientId: string) => void;
  trigger?: React.ReactNode;
}

export function QuickClientSheet({ onSuccess, trigger }: QuickClientSheetProps) {
  const [open, setOpen] = useState(false);

  const form = useForm<ClientFormData>({
    resolver: zodResolver(ClientSchema),
    defaultValues: {
      clientType: ClientType.PERSONA_FISICA,
      ruc: "",
      firstName: "",
      lastName: "",
      phone: "",
    },
  });

  const onSubmit = async (data: ClientFormData) => {
    try {
      const payload = { ...data };
      const fullName = `${payload.firstName || ""} ${payload.lastName || ""}`.trim();
      payload.businessName = fullName || `Cliente ${payload.ruc}`;

      if (!payload.phone?.trim()) payload.phone = undefined;
      if (!payload.firstName?.trim()) payload.firstName = undefined;
      if (!payload.lastName?.trim()) payload.lastName = undefined;

      const result = await createClient(payload);

      if (result.success) {
        toast.success("Cliente creado correctamente");
        form.reset();
        setOpen(false);
        if (
          onSuccess &&
          "data" in result &&
          typeof result.data === "object" &&
          result.data !== null &&
          "id" in result.data
        ) {
          const clientData = result.data as { id?: string };
          if (clientData.id) {
            onSuccess(clientData.id);
          }
        }
      } else {
        toast.error(result.error || "Ocurrió un error al guardar el cliente");
      }
    } catch {
      toast.error("Ocurrió un error inesperado al guardar el cliente");
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2 font-medium">
            <Plus className="h-4 w-4" />
            Crear Cliente Rápido
          </Button>
        )}
      </SheetTrigger>
      <SheetContent className="sm:max-w-[400px]">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            <SheetTitle>Nuevo Cliente Rápido</SheetTitle>
          </div>
          <SheetDescription>Registro ágil para clientes individuales y mostrador.</SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 mt-6">
            <FormField
              control={form.control}
              name="ruc"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-foreground">
                    RUC / Cédula de Identidad <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: 4567890 o 4567890-1"
                      {...field}
                      value={field.value || ""}
                      className="font-mono"
                      autoFocus
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-foreground">
                    Nombres <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Juan Carlos" {...field} value={field.value || ""} />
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
                  <FormLabel className="font-semibold text-foreground">
                    Apellidos <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Pérez González" {...field} value={field.value || ""} />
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
                  <FormLabel className="text-muted-foreground font-normal">
                    Teléfono / WhatsApp{" "}
                    <span className="text-xs text-muted-foreground/70">(Opcional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: 0981 123456" {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-4">
              <Button
                type="submit"
                className="w-full font-semibold"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Cliente
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
