"use server";

import type { TranslateNewsPayload, TranslateActionResult } from "@/@core/types/ai.types";

const OPEN_ROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const TRANSLATION_PROMPT = (payload: TranslateNewsPayload) => `
You are a professional news translator from Spanish to English.

Translate the following news content. IMPORTANT RULES:
1. Preserve all HTML tags exactly as they are — only translate the visible text.
2. Return ONLY a valid JSON object with keys: "tituloEn", "resumenEn", "contenidoEn".
3. Do not add any markdown code fences or extra text.

--- INPUT ---
Title (ES): ${payload.tituloEs}
Summary (ES): ${payload.resumenEs}
Content (ES, HTML): ${payload.contenidoEs}
--- END INPUT ---
`;

export async function translateNews(
  payload: TranslateNewsPayload
): Promise<TranslateActionResult> {
  const apiKey = process.env.OPEN_ROUTER_API_KEY;
  const model = process.env.OPEN_ROUTER_MODEL ?? "google/gemma-3-27b-it:free";

  if (!apiKey) {
    return { success: false, error: "Open Router API Key no configurada en el servidor." };
  }

  try {
    const response = await fetch(OPEN_ROUTER_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: TRANSLATION_PROMPT(payload) }],
        response_format: { type: "json_object" },
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return {
        success: false,
        error: `Error de Open Router (${response.status}): ${err?.error?.message ?? "sin detalle"}`,
      };
    }

    const json = await response.json();
    const content = json.choices?.[0]?.message?.content;

    if (!content) {
      return { success: false, error: "La API no retornó contenido traducido." };
    }

    const parsed = JSON.parse(content) as {
      tituloEn: string;
      resumenEn: string;
      contenidoEn: string;
    };

    if (!parsed.tituloEn || !parsed.resumenEn || !parsed.contenidoEn) {
      return { success: false, error: "La traducción recibida está incompleta." };
    }

    return { success: true, data: parsed };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return { success: false, error: `Error al conectar con Open Router: ${message}` };
  }
}
