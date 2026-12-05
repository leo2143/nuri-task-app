import apiClient from "../config/axios";
import type { ISuccessResponse } from "../interfaces";
import { API_BASE_URL } from "../config/env";

interface ISubscriptionData {
  subscription: {
    isActive: boolean;
    startDate: string | null;
    endDate: string | null;
  };
}

interface IActivateResponse {
  init_point: string;
}

/** Servicio de la suscripción premium del usuario. */
export const subscriptionService = {
  /** Inicia la suscripción y devuelve la URL de pago (`init_point`). POST `/api/subscription/activate`. */
  activate: async (): Promise<IActivateResponse> => {
    const response = await apiClient.post<ISuccessResponse<IActivateResponse>>(
      `${API_BASE_URL}/api/subscription/activate`
    );
    return response.data.data!;
  },

  /** Cancela la suscripción del usuario. POST `/api/subscription/cancel`. */
  cancel: async (): Promise<ISubscriptionData> => {
    const response = await apiClient.post<ISuccessResponse<ISubscriptionData>>(
      `${API_BASE_URL}/api/subscription/cancel`
    );
    return response.data.data!;
  },

  /** Trae el estado de la suscripción del usuario. GET `/api/subscription/status`. */
  getStatus: async (): Promise<ISubscriptionData> => {
    const response = await apiClient.get<ISuccessResponse<ISubscriptionData>>(
      `${API_BASE_URL}/api/subscription/status`
    );
    return response.data.data!;
  },
};
