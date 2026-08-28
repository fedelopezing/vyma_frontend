"use client";

import Link from "next/link";
import Image from "next/image";
import { Edit, Trash, Eye, Newspaper } from "lucide-react";

import type { News } from "@/@core/types/news.types";
import { CATEGORY_CONFIG } from "../_lib/constants";
import { StatusToggleBadge } from "./StatusToggleBadge";

import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, cn } from "@/lib/utils";

export interface NewsTableRowProps {
  item: News;
  onDelete: (id: string, title: string) => void;
}

export function NewsTableRow({ item, onDelete }: NewsTableRowProps) {
  const catConfig = CATEGORY_CONFIG[item.categoria];

  return (
    <TableRow className="group hover:bg-muted/30 transition-colors duration-150">
      {/* Thumbnail */}
      <TableCell className="w-12 pl-4">
        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-border/40 bg-muted flex-shrink-0">
          {item.imagenPortada ? (
            <Image
              src={item.imagenPortada}
              alt={item.tituloEs}
              fill
              sizes="40px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full">
              <Newspaper className="w-4 h-4 text-muted-foreground/40" />
            </div>
          )}
        </div>
      </TableCell>

      {/* Title */}
      <TableCell className="font-medium">
        <span className="line-clamp-1 text-[13px] leading-snug text-foreground group-hover:text-primary transition-colors duration-150">
          {item.tituloEs}
        </span>
        <div className="mt-1 flex items-center gap-1.5">
          <Badge
            variant="outline"
            className="text-[10px] px-1.5 py-0 h-4 border-border/70 font-mono"
          >
            ES
          </Badge>
          {item.tituloEn && (
            <Badge
              variant="outline"
              className="text-[10px] px-1.5 py-0 h-4 border-primary/40 text-primary font-mono"
            >
              EN
            </Badge>
          )}
        </div>
      </TableCell>

      {/* Category */}
      <TableCell>
        <Badge
          variant="outline"
          className={cn(
            "text-[11px] px-2 py-0.5 font-medium border transition-colors duration-150",
            catConfig.className,
          )}
        >
          {catConfig.label}
        </Badge>
      </TableCell>

      {/* Status — interactive toggle */}
      <TableCell>
        <StatusToggleBadge id={item.id} status={item.estado} title={item.tituloEs} />
      </TableCell>

      {/* Date */}
      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(String(item.createdAt))}
      </TableCell>

      {/* Actions */}
      <TableCell className="text-center">
        <div className="flex justify-center gap-0.5 opacity-70 group-hover:opacity-100 transition-opacity duration-150">
          <Link href={`/news/${item.id}`}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 hover:bg-secondary/80 transition-all duration-150"
              title="Ver detalle"
            >
              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
            </Button>
          </Link>
          <Link href={`/news/${item.id}/edit`}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 hover:bg-primary/10 transition-all duration-150"
              title="Editar"
            >
              <Edit className="h-3.5 w-3.5 text-primary" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-destructive/10 transition-all duration-150"
            title="Eliminar"
            onClick={() => onDelete(item.id, item.tituloEs)}
          >
            <Trash className="h-3.5 w-3.5 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
