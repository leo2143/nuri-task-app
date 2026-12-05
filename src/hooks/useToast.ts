import { useContext } from "react";
import { ToastStateContext, ToastActionsContext } from "../context/ToastContext";
import type {
  ToastActions,
  ToastContextType,
  ToastState,
} from "../context/ToastContext";

/** Estado de los toasts (toast visible y última racha). */
export function useToastState(): ToastState {
  const context = useContext(ToastStateContext);
  if (context === undefined) {
    throw new Error("useToastState debe ser usado dentro de un ToastProvider");
  }
  return context;
}

/** Acciones de los toasts (notificar completación, iniciar salida y cerrar). */
export function useToastActions(): ToastActions {
  const context = useContext(ToastActionsContext);
  if (context === undefined) {
    throw new Error("useToastActions debe ser usado dentro de un ToastProvider");
  }
  return context;
}

/** Estado y acciones de los toasts combinados. */
export function useToast(): ToastContextType {
  const state = useToastState();
  const actions = useToastActions();
  return { ...state, ...actions };
}
