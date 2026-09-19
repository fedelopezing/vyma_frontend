/**
 * positions.types.ts
 *
 * Tipos globales para el módulo de Puestos y Cargos.
 * Fuente de verdad: Swagger /api/v1/positions (PositionResponseDto)
 * Sincronizado: 2026-09-17
 *
 * Contratos verificados contra http://localhost:3100/api/v1/docs#/Positions
 */

// ─── Entidad de Respuesta ────────────────────────────────────────────────────

/** Espejo exacto de PositionResponseDto del backend */
export interface Position {
  id: number;          // Ejemplo: 1
  uuid: string;        // Ejemplo: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
  companyId: number;   // Ejemplo: 1
  name: string;        // Ejemplo: "Personal de Limpieza"
  description: string | null;  // Ejemplo: "Encargado de limpieza" — nullable
  isActive: boolean;   // Ejemplo: true
  createdAt: string;   // ISO 8601
  updatedAt: string;   // ISO 8601
}

// ─── DTOs de Escritura ───────────────────────────────────────────────────────

/** POST /api/v1/positions — espejo de CreatePositionDto */
export interface CreatePositionDto {
  name: string;          // Requerido, maxLength: 100
  description?: string;  // Opcional, maxLength: 255
}

/** PATCH /api/v1/positions/:id — espejo de UpdatePositionDto */
export interface UpdatePositionDto {
  name?: string;         // maxLength: 100
  description?: string;  // maxLength: 255
  isActive?: boolean;
}

// ─── Query Params ────────────────────────────────────────────────────────────

export interface PositionQueryParams {
  search?: string;
  isActive?: boolean;
}
