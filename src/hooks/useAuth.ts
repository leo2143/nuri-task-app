import { useContext } from "react";
import {
  AuthStateContext,
  AuthActionsContext,
} from "../context/AuthContext";
import type {
  AuthActions,
  AuthContextType,
  AuthState,
} from "../context/AuthContext";

/**
 * Estado de auth (user, flags)
 * @throws {Error} Si se usa fuera del AuthProvider
 */
export function useAuthState(): AuthState {
  const context = useContext(AuthStateContext);
  if (context === undefined) {
    throw new Error("useAuthState debe ser usado dentro de un AuthProvider");
  }
  return context;
}

/**
 * acciones de auth
 * @throws {Error} Si se usa fuera del AuthProvider
 */
export function useAuthActions(): AuthActions {
  const context = useContext(AuthActionsContext);
  if (context === undefined) {
    throw new Error("useAuthActions debe ser usado dentro de un AuthProvider");
  }
  return context;
}

/**
 * Merge de estado + acciones
 * @throws {Error} Si se usa fuera del AuthProvider
 */
export function useAuth(): AuthContextType {
  return { ...useAuthState(), ...useAuthActions() };
}
