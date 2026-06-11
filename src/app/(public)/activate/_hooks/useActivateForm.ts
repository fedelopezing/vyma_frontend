"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";

import { activateAccount } from "@/@core/actions/auth/auth.actions";
import { ActivateFormData, ActivateAccountSchema } from "@/@core";

export function useActivateForm(token: string) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<ActivateFormData>({
    resolver: zodResolver(ActivateAccountSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (data: ActivateFormData) => {
    startTransition(async () => {
      const result = await activateAccount(token, data);

      if (result === "success") {
        toast.success("Cuenta activada exitosamente. Ahora puedes iniciar sesión.");
        router.push("/login");
      } else {
        toast.error(result);
      }
    });
  };

  return { form, isPending, onSubmit };
}
