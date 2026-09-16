"use client";

import { useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { toast } from "react-toastify";

export function SessionGuardian() {
  const { data: session } = useSession();
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (session?.error === "RefreshAccessTokenError" && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      toast.error("Tu sesión ha expirado por inactividad. Por favor, vuelve a iniciar sesión.", {
        toastId: "session-expired",
      });
      signOut({ callbackUrl: "/login", redirect: true });
    }
  }, [session?.error]);

  return null;
}
