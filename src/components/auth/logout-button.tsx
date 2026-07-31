"use client";

import { useTransition } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { logout } from "@/@core";

export function LogoutButton() {
  const [isPending, startTransition] = useTransition();

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault(); // Evitar cerrar el dropdown de golpe antes de que empiece la transición si es necesario, aunque Radix suele cerrar en select.
    startTransition(async () => {
      await logout();
    });
  };

  return (
    <DropdownMenuItem
      onClick={handleLogout}
      disabled={isPending}
      className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer w-full"
    >
      {isPending ? "Cerrando sesión..." : "Cerrar Sesión"}
    </DropdownMenuItem>
  );
}
