import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  Edit,
  Calendar,
  Info,
  Languages,
  Type,
  AlignLeft,
  Tag,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, getAuthHeaders } from "@/lib";
import { News, NewsStatus } from "@/@core/types/news.types";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default async function NewsDetailPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;

  let news: News;
  try {
    const headers = await getAuthHeaders();
    const response = await api.get<News>(`/news/admin/${id}`, { headers });
    news = response.data;
  } catch (error) {
    console.error("Error fetching news detail:", error);
    return notFound();
  }

  const categoryName = news.categoria.toLowerCase().replace("_", " ");

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
              Detalle de Noticia
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <Badge
                variant="outline"
                className="capitalize text-xs font-medium px-2 py-0.5 rounded-md flex items-center gap-1.5 border-primary/20 bg-primary/5 text-primary"
              >
                <Tag className="w-3 h-3" />
                {categoryName}
              </Badge>
              <Badge
                variant={news.estado === NewsStatus.PUBLICADO ? "default" : "secondary"}
                className="text-xs font-medium px-2 py-0.5 rounded-md flex items-center gap-1.5"
              >
                <Activity className="w-3 h-3" />
                {news.estado.toLowerCase()}
              </Badge>
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 ml-1">
                <Calendar className="w-3.5 h-3.5" />
                Actualizado el {formatDate(String(news.updatedAt))}
              </span>
            </div>
          </div>
        </div>
        <Link href={`/news/${news.id}/edit`}>
          <Button className="rounded-full shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.98]">
            <Edit className="h-4 w-4 mr-2" /> Editar Noticia
          </Button>
        </Link>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Image & Meta */}
        <div className="lg:col-span-1 space-y-6">
          {/* Featured Image */}
          <Card className="overflow-hidden border-border/40 shadow-sm transition-all duration-300 hover:shadow-md group">
            <div className="aspect-video relative bg-muted flex items-center justify-center overflow-hidden">
              {news.imagenPortada ? (
                <Image
                  src={news.imagenPortada}
                  alt={news.tituloEs}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  priority
                />
              ) : (
                <div className="text-muted-foreground flex flex-col items-center gap-2">
                  <Info className="w-8 h-8 opacity-20" />
                  <span className="text-sm font-medium">Sin imagen de portada</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Translations (ES/EN) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border/40 shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border/40 pb-4">
              <div className="flex items-center gap-2">
                <Languages className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Español (ES)</CardTitle>
              </div>
              <CardDescription>Contenido principal de la noticia</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2 group">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <Type className="w-3.5 h-3.5" /> Título
                </h4>
                <p className="font-bold text-xl text-foreground leading-tight group-hover:text-primary transition-colors duration-200">
                  {news.tituloEs}
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <AlignLeft className="w-3.5 h-3.5" /> Resumen
                </h4>
                <p className="text-muted-foreground text-[15px] leading-relaxed">
                  {news.resumenEs}
                </p>
              </div>
              <Separator className="bg-border/40" />
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Contenido
                </h4>
                <div
                  className="prose prose-sm dark:prose-invert max-w-none 
                  prose-headings:text-foreground prose-a:text-primary 
                  prose-p:leading-relaxed prose-img:rounded-xl 
                  bg-muted/10 p-5 rounded-xl border border-border/40"
                  dangerouslySetInnerHTML={{ __html: news.contenidoEs }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/40 shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border/40 pb-4">
              <div className="flex items-center gap-2">
                <Languages className="w-5 h-5 text-muted-foreground" />
                <CardTitle className="text-lg">Inglés (EN)</CardTitle>
              </div>
              <CardDescription>Traducción de la noticia (Opcional)</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {!news.tituloEn && !news.resumenEn && !news.contenidoEn ? (
                <div className="text-center py-10 text-muted-foreground flex flex-col items-center gap-3">
                  <Info className="w-10 h-10 opacity-20" />
                  <p className="font-medium text-sm">No hay contenido en inglés cargado aún.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-2 group">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                      <Type className="w-3.5 h-3.5" /> Title
                    </h4>
                    <p className="font-bold text-xl text-foreground leading-tight group-hover:text-primary transition-colors duration-200">
                      {news.tituloEn || "—"}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                      <AlignLeft className="w-3.5 h-3.5" /> Summary
                    </h4>
                    <p className="text-muted-foreground text-[15px] leading-relaxed">
                      {news.resumenEn || "—"}
                    </p>
                  </div>
                  <Separator className="bg-border/40" />
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Content
                    </h4>
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none 
                      prose-headings:text-foreground prose-a:text-primary 
                      prose-p:leading-relaxed prose-img:rounded-xl 
                      bg-muted/10 p-5 rounded-xl border border-border/40"
                      dangerouslySetInnerHTML={{ __html: news.contenidoEn || "" }}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
