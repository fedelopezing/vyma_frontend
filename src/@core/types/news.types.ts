export enum NewsCategory {
  NOTICIA = "NOTICIA",
  COMUNICADO = "COMUNICADO",
  EVENTO_SOCIO = "EVENTO_SOCIO",
}

export enum NewsStatus {
  BORRADOR = "BORRADOR",
  PUBLICADO = "PUBLICADO",
}

export interface News {
  id: string;
  slugEs: string;
  slugEn: string;
  tituloEs: string;
  tituloEn: string | null;
  resumenEs: string;
  resumenEn: string | null;
  contenidoEs: string;
  contenidoEn: string | null;
  imagenPortada: string;
  categoria: NewsCategory;
  estado: NewsStatus;
  autorId: number;
  createdAt: string | Date;
  updatedAt: string | Date;
  deletedAt: string | Date | null;
}
