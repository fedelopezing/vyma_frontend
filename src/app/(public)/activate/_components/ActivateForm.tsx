"use client";

import { Input } from "@/components/ui/input";
import { ButtonLoader } from "@/components/ui/button-loader";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { ActivateHero } from "./ActivateHero";
import { useActivateForm } from "../_hooks/useActivateForm";

interface ActivateFormProps {
  token: string;
}

export function ActivateForm({ token }: ActivateFormProps) {
  const { form, isPending, onSubmit } = useActivateForm(token);

  return (
    <div className="h-screen bg-[url(/images/webps/bg-body.webp)] bg-cover bg-no-repeat bg-center flex justify-center">
      <div className="flex flex-col justify-center max-w-96 w-full px-8">

        <ActivateHero />

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full">

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nueva contraseña</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} autoComplete="new-password" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem className="mt-5">
                  <FormLabel>Confirmar contraseña</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} autoComplete="new-password" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="mt-8">
              <ButtonLoader
                isPending={isPending}
                submitText="Activar Cuenta"
                loadingText="Activando..."
              />
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
