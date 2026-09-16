/**
 * positions.types.ts
 *
 * Tipos globales para el módulo de Puestos y Cargos.
 * Fuente de verdad: Swagger /api/v1/positions (PositionResponseDto)
 * Sincronizado: 2026-09-14
 */

export interface Position {
  id: number;
  uuid: string;
  companyId: number;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface PositionQueryParams {
  search?: string;
  isActive?: boolean;
}
