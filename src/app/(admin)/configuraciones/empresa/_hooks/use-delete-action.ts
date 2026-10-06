"use client";

import { useState, useTransition, useEffect } from "react";
import { toast } from "react-toastify";

export interface UseDeleteActionOptions {
  action: (id: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  successMessage?: string;
  onDeleted?: (id: string) => void;
}

export function useDeleteAction({
  action,
  successMessage = "Registro eliminado correctamente",
  onDeleted,
}: UseDeleteActionOptions) {
  const [targetId, setTargetId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isDialogOpen = targetId !== null;

  // Safeguard: Ensure body pointer-events is restored upon dialog close or unmount
  useEffect(() => {
    if (!isDialogOpen) {
      const timer = setTimeout(() => {
        if (typeof document !== "undefined" && document.body.style.pointerEvents === "none") {
          document.body.style.pointerEvents = "";
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isDialogOpen]);

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined" && document.body.style.pointerEvents === "none") {
        document.body.style.pointerEvents = "";
      }
    };
  }, []);

  const requestDelete = (id: string) => {
    setTargetId(id);
  };

  const cancelDelete = () => {
    setTargetId(null);
  };

  const confirmDelete = () => {
    if (!targetId) return;

    const idToDelete = targetId;
    startTransition(async () => {
      const res = await action(idToDelete);
      if (res.success) {
        toast.success(res.message || successMessage);
        onDeleted?.(idToDelete);
        setTargetId(null);
      } else {
        toast.error(res.error || "Ocurrió un error al eliminar");
      }
    });
  };

  return {
    targetId,
    isPending,
    isDialogOpen,
    requestDelete,
    cancelDelete,
    confirmDelete,
    setTargetId,
  };
}
