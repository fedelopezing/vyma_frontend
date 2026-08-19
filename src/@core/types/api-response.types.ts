export interface ActionSuccess<T = unknown> {
  success: true;
  data: T;
}

export interface ActionError {
  success: false;
  statusCode: number;
  error: string; // Mensaje principal listo para mostrar en Toast o Alerta
  details?: string[] | Record<string, string[]>; // Detalle de campos con error
  code?: string; // Código de error de negocio (ej: 'DUPLICATE_RUC')
}

export type ActionResult<T = unknown> = ActionSuccess<T> | ActionError;

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}
