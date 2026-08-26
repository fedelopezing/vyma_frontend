export interface TranslateNewsPayload {
  tituloEs: string;
  resumenEs: string;
  contenidoEs: string;
}

export interface TranslateNewsResult {
  tituloEn: string;
  resumenEn: string;
  contenidoEn: string;
}

export type TranslateActionResult =
  | { success: true; data: TranslateNewsResult }
  | { success: false; error: string };
