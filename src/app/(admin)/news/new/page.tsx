import Link from "next/link";
import { ChevronLeft, PenTool } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewsForm } from "../_components/NewsForm";

export default function NewNewsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
        <div className="flex items-center gap-4">
          <Link href="/news">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-full transition-all duration-200 hover:bg-secondary hover:shadow-sm"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              Crear Nueva Noticia
            </h2>
            <p className="text-muted-foreground text-sm mt-1 flex items-center gap-1.5">
              <PenTool className="w-3.5 h-3.5" />
              Completa los datos en español e inglés para publicar en el portal.
            </p>
          </div>
        </div>
      </div>

      <NewsForm />
    </div>
  );
}
