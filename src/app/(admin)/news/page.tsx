import Link from "next/link";
import { Plus, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewsTable } from "./_components/NewsTable";
import { NewsCategory, NewsStatus } from "@/@core/types/news.types";
import { parseEnumValue } from "@/lib/utils";

export default async function NewsPage(props: {
  searchParams: Promise<{
    page?: string;
    q?: string;
    search?: string;
    categoria?: string;
    estado?: string;
    dateFrom?: string;
    dateTo?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const currentPage = Number(searchParams.page ?? 1);
  const categoria = parseEnumValue(NewsCategory, searchParams.categoria);
  const estado = parseEnumValue(NewsStatus, searchParams.estado);
  const searchQuery = searchParams.q ?? searchParams.search ?? "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary/10">
              <Newspaper className="h-4.5 w-4.5 text-primary" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Noticias y Publicaciones
            </h1>
          </div>
          <p className="text-muted-foreground text-sm mt-1.5 ml-0.5">
            Administra noticias, comunicados institucionales y eventos del portal.
          </p>
        </div>
        <Link href="/news/new">
          <Button className="gap-2 shadow-sm">
            <Plus className="h-4 w-4" />
            Nueva Noticia
          </Button>
        </Link>
      </div>

      <NewsTable
        initialPage={currentPage}
        initialQ={searchQuery}
        initialCategoria={categoria}
        initialEstado={estado}
        initialDateFrom={searchParams.dateFrom ?? ""}
        initialDateTo={searchParams.dateTo ?? ""}
      />
    </div>
  );
}
