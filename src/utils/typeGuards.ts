/**
 * Type Guards para verificar tipos de respuestas de la API
 */

import type { IConflictResponse } from "../interfaces";

/**
 * Verifica si la respuesta es un error de conflicto (409)
 */
export function isConflictResponse(data: unknown): data is IConflictResponse {
  return (
    typeof data === "object" &&
    data !== null &&
    "status" in data &&
    (data as IConflictResponse).status === 409 &&
    "success" in data &&
    (data as IConflictResponse).success === false &&
    "meta" in data &&
    typeof (data as IConflictResponse).meta === "object" &&
    (data as IConflictResponse).meta !== null &&
    "conflict" in ((data as IConflictResponse).meta as object)
  );
}
