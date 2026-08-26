"use client";

import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTranslateNews } from "../_hooks/use-translate-news";

export function TranslateButton() {
  const {
    isPending,
    showConfirm,
    setShowConfirm,
    handleTranslateClick,
    handleConfirmOverwrite,
  } = useTranslateNews();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={handleTranslateClick}
        className="gap-1.5 text-xs border-primary/30 text-primary hover:bg-primary/5 hover:text-primary hover:border-primary/50 transition-all duration-200 rounded-full shadow-sm"
      >
        {isPending ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Sparkles className="w-3.5 h-3.5" />
        )}
        {isPending ? "Traduciendo..." : "Traducir con IA"}
      </Button>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent className="border-border/40 shadow-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Sobrescribir traducción?</AlertDialogTitle>
            <AlertDialogDescription>
              Ya hay contenido en Inglés. Si continúas, la IA reemplazará los campos con
              una nueva traducción. Esta acción no se puede deshacer sin recargar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full shadow-sm">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmOverwrite} className="rounded-full shadow-sm">
              Sí, traducir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
