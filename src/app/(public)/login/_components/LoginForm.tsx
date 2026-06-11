"use client";

import Link from "next/link";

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

import { LoginHero } from "./LoginHero";
import { useLoginForm } from "../_hooks/useLoginForm";

export function LoginForm() {
  const { form, isPending, onSubmit } = useLoginForm();

  return (
    <div className="h-screen bg-[url(/images/webps/bg-body.webp)] bg-cover bg-no-repeat bg-center flex justify-center">
      <div className="flex flex-col justify-center max-w-96">

        <LoginHero />

        <div className="w-full px-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="mt-5">
                    <FormLabel>Contraseña</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} autoComplete="off" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <ButtonLoader
                isPending={isPending}
                submitText="Iniciar Sesión"
                loadingText="Iniciando..."
              />
            </form>
          </Form>

          <p className="text-xs text-muted-foreground text-center mt-4">
            ¿Olvidaste tu contraseña?{" "}
            <Link
              href="/forgot-password"
              className="text-primary transition-colors hover:text-primary/80"
            >
              Recuperar
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
