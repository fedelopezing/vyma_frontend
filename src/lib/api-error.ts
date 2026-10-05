import axios from "axios";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import type { ActionError } from "@/@core";

export function handleActionError(
  error: unknown,
  fallbackMessage = "Ocurrió un error inesperado",
): ActionError {
  // Re-lanzar errores de control de flujo de Next.js (redirects, notFound)
  unstable_rethrow(error);

  if (axios.isAxiosError(error)) {
    const statusCode = error.response?.status || 500;
    const responseData = error.response?.data;

    // Caso 1: Backend devuelve objeto con mensaje
    if (responseData) {
      const rawMessage = responseData.message || responseData.error;

      if (Array.isArray(rawMessage)) {
        return {
          success: false,
          statusCode,
          error: rawMessage.join(", "),
          details: rawMessage,
          code: responseData.code,
        };
      }

      if (typeof rawMessage === "string" && rawMessage.trim().length > 0) {
        return {
          success: false,
          statusCode,
          error: rawMessage,
          details: responseData.details,
          code: responseData.code,
        };
      }
    }

    // Caso 2: Sin respuesta del servidor (Network Error)
    if (error.request && !error.response) {
      return {
        success: false,
        statusCode: 503,
        error: "No se pudo conectar con el servidor. Verifica tu conexión a internet.",
      };
    }

    // Caso 3: Códigos de estado HTTP estándar
    switch (statusCode) {
      case 400:
        return {
          success: false,
          statusCode,
          error: "Solicitud inválida. Revisa los datos ingresados.",
        };
      case 401:
        return { success: false, statusCode, error: "Sesión no autorizada o expirada." };
      case 403:
        return {
          success: false,
          statusCode,
          error: "No tienes permisos suficientes para realizar esta acción.",
        };
      case 404:
        return { success: false, statusCode, error: "El recurso solicitado no fue encontrado." };
      case 409:
        return {
          success: false,
          statusCode,
          error: "Conflicto: El registro ya existe o está duplicado.",
        };
      case 413:
        return {
          success: false,
          statusCode,
          error: "El archivo adjunto supera el tamaño máximo permitido (5 MB).",
        };
      case 500:
      default:
        return { success: false, statusCode, error: fallbackMessage };
    }
  }

  if (error instanceof Error) {
    return {
      success: false,
      statusCode: 500,
      error: error.message || fallbackMessage,
    };
  }

  return {
    success: false,
    statusCode: 500,
    error: fallbackMessage,
  };
}

export type ActionValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errorResponse: ActionError };

/**
 * Valida la entrada de un Server Action contra un esquema Zod.
 * Si la validación falla, produce automáticamente la respuesta de error normalizada (HTTP 422).
 */
export function validateActionInput<T>(
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  data: unknown,
  fallbackMessage = "Datos de formulario inválidos",
): ActionValidationResult<T> {
  const result = schema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      errorResponse: {
        success: false,
        statusCode: 422,
        error: fallbackMessage,
        details: result.error.flatten().fieldErrors as Record<string, string[]>,
      },
    };
  }

  return {
    success: true,
    data: result.data,
  };
}
