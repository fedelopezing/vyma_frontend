"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";

import { authenticate, LoginFormData, LoginSchema } from "@/@core";

export function useLoginForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginFormData) => {
    startTransition(async () => {
      const result = await authenticate(data);

      if (result === "success") {
        toast.success("Inicio de sesión exitoso");
        router.push("/admin/calendario");
      } else {
        toast.error(result);
      }
    });
  };

  return { form, isPending, onSubmit };
}
