/**
 * Interfaces para las respuestas de la API
 * Define la estructura de las respuestas exitosas y de error
 * Actualizado para coincidir con el formato del backend usando 'meta'
 */

/**
 * Interface base para respuestas de la API
 */
export interface IBaseResponse {
  message: string | null;
  status: number;
  success: boolean;
  data: unknown;
  meta: unknown;
}

/**
 * Interface para metadata de paginación basada en cursor
 */
export interface IPaginationMeta {
  count: number;
  nextCursor: string | null;
  hasMore: boolean;
  limit: number;
}

/**
 * Interface para respuestas exitosas con datos
 * @property {T | null} data - Datos de la respuesta
 * @property {Object | null} meta - Metadatos adicionales (count, pagination, etc.)
 */
export interface ISuccessResponse<T = unknown> extends IBaseResponse {
  data: T | null;
  meta: IPaginationMeta | null;
  success: true;
  status: 200;
}

/**
 * Interface para respuestas de recurso creado exitosamente (201)
 * @property {T} data - Datos del recurso creado
 * @property {Object | null} meta - p. ej. `{ emailSent }` en registro
 */
export interface ICreatedResponse<T = unknown> extends IBaseResponse {
  data: T;
  meta: { emailSent?: boolean } | null;
  status: 201;
  success: true;
}

/**
 * Interface para respuestas de conflicto (409)
 * Usado cuando un recurso ya existe (ej: email duplicado)
 * @property {null} data - Siempre null
 * @property {Object | null} meta - Metadatos con información del conflicto
 * @example
 * // Uso típico: email duplicado, username duplicado, etc.
 * const response: IConflictResponse = {
 *   success: false,
 *   status: 409,
 *   message: 'El email ya está registrado',
 *   data: null,
 *   meta: { conflict: { field: 'email', value: 'user@example.com' } }
 * };
 */
export interface IConflictResponse extends IBaseResponse {
  data: null;
  meta: {
    conflict: {
      field: string | null;
      value: unknown;
    };
  } | null;
  status: 409;
  success: false;
}
