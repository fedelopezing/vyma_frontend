'use client';

// Libraries
import {toast} from "react-toastify";
// import { ButtonLoader } from "@/components";

// Zod
import {zodResolver} from "@hookform/resolvers/zod";
import {useForm} from "react-hook-form";

// Shadcn UI
import {Input} from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";

import { authenticate } from '@/@core/actions/auth/auth.actions';


import Image from "next/image";
import {ButtonLoader} from "@/components/ui/button-loader";
import {LoginFormData, LoginSchema} from "@/@core";
import { useRouter } from 'next/navigation';

const LoginView = () => {
  const router = useRouter();

  // Define the form
  const form = useForm({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    const result = await authenticate(undefined, data);
    if (result === "success") {
      toast.success("Inicio de sesión exitoso"); // Muestra un mensaje de éxito
      router.push("/dashboard"); // Redirige al dashboard
    } else {
      toast.error(result); // Muestra un mensaje de error
    }
  };


  return (
      <div className="h-screen bg-[url(/images/webps/bg-body.webp)] bg-cover bg-no-repeat bg-center flex justify-center">
        <div className="flex flex-col justify-center max-w-96">
          <div className="mb-16 px-8">
            <Image
                className="mb-14"
                src="/images/svgs/logo-alt.svg"
                alt="Vyma logo"
                width={150}
                height={64}
                priority
            />

            <h2 className="font-bold text-4xl mb-4">¡Hola!</h2>
            <p className="text-sm font-bold">Organiza tu tiempo con armonía.</p>
            <p className="text-sm">Vyma es la solución ideal para gestionar reservas de manera fácil y eficiente,
              conectando negocios y clientes con fluidez.</p>
          </div>

          <div className="w-full px-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>

                {/* Field email--------------------------- */}
                <FormField
                    control={form.control}
                    name="email"
                    render={({field}) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage/>
                        </FormItem>
                    )}
                />

                {/* Field Password------------------------ */}
                <FormField
                    control={form.control}
                    name="password"
                    render={({field}) => (
                        <FormItem className="mt-5">
                          <FormLabel>Contraseña</FormLabel>
                          <FormControl>
                            <Input type="password" {...field} autoComplete="off"/>
                          </FormControl>
                          <FormMessage/>
                        </FormItem>
                    )}
                />

                <ButtonLoader
                    isPending={false}
                    submitText="Iniciar Sesión"
                    loadingText="Iniciando..."
                />
              </form>
            </Form>

            <p className="text-xs text-muted-foreground text-center mt-4">
              Olvidaste tu contraseña? <a href="#" className="text-primary">Recuperar</a>
            </p>
          </div>
        </div>
      </div>
  );
};

export {LoginView};