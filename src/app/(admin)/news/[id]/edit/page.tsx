import Link from "next/link";
import { ChevronLeft, PenTool } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewsForm } from "../../_components/NewsForm";
import { api, getAuthHeaders } from "@/lib";
import { News } from "@/@core/types/news.types";
import { notFound } from "next/navigation";

export default async function EditNewsPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;

  let news: News;
  try {
    const headers = await getAuthHeaders();
    const response = await api.get<News>(`/news/admin/${id}`, { headers });
    news = response.data;
  } catch (error) {
    console.error("Error fetching news for edit:", error);
    return notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
        <div className="flex items-center gap-4">
          <Link href={`/news/${id}`}>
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
              Editar Noticia
            </h2>
            <p className="text-muted-foreground text-sm mt-1 flex items-center gap-1.5">
              <PenTool className="w-3.5 h-3.5" />
              Estás editando &quot;{news.tituloEs}&quot;.
            </p>
          </div>
        </div>
      </div>

      <NewsForm
        initialData={{
          id: news.id,
          tituloEs: news.tituloEs,
          resumenEs: news.resumenEs,
          contenidoEs: news.contenidoEs,
          tituloEn: news.tituloEn,
          resumenEn: news.resumenEn,
          contenidoEn: news.contenidoEn,
          imagenPortada: news.imagenPortada,
          categoria: news.categoria,
          estado: news.estado,
        }}
      />
    </div>
  );
}
