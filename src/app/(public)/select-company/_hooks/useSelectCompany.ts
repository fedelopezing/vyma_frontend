import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTransition } from "react";
import { logout } from "@/@core/actions/auth/auth.actions";
import type { AuthSuccess } from "@/@core/types/auth.types";
import { setAuthCache } from "@/lib";

export function useSelectCompany() {
  const router = useRouter();
  const { update } = useSession();
  const [isLoggingOut, startLogoutTransition] = useTransition();
  const queryClient = useQueryClient();

  const selectCompanyMutation = useMutation({
    mutationFn: async (companyUuid: string): Promise<AuthSuccess> => {
      const res = await fetch("/api/auth/select-company", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ companyUuid }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error al seleccionar la organización");
      }

      return res.json() as Promise<AuthSuccess>;
    },
    onSuccess: async (data, companyUuid) => {
      setAuthCache(data.accessToken, companyUuid);
      // NextAuth session update. Trigger update in jwt callback.
      await update({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        companyUuid: companyUuid,
        user: data.user,
      });

      // Clear all react-query cache to prevent cross-company data leakage
      queryClient.clear();

      router.push("/dashboard");
      router.refresh(); // Ensure RSC state is re-evaluated
    },
  });

  const handleLogout = () => {
    startLogoutTransition(async () => {
      await logout();
    });
  };

  return {
    selectCompany: selectCompanyMutation.mutate,
    isPending: selectCompanyMutation.isPending,
    error: selectCompanyMutation.error ? selectCompanyMutation.error.message : null,
    variables: selectCompanyMutation.variables,
    logout: handleLogout,
    isLoggingOut,
  };
}
