import apiClient from "../config/axios";
import { API_BASE_URL, VAPID_PUBLIC_KEY } from "../config/env";

/** Convierte una clave base64 URL-safe en bytes para `applicationServerKey`. */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/** Servicio de suscripción a notificaciones push del navegador. */
export const pushNotificationService = {
  /** Indica si el navegador soporta service worker, push y notificaciones. */
  isPushSupported(): boolean {
    return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  },

  /** Solicita el permiso de notificaciones; devuelve `denied` si el navegador no las soporta. */
  async requestPermission(): Promise<NotificationPermission> {
    if (!("Notification" in window)) return "denied";
    return Notification.requestPermission();
  },

  /** Devuelve la suscripción push actual del dispositivo, o `null`. */
  async getExistingSubscription(): Promise<PushSubscription | null> {
    const registration = await navigator.serviceWorker.ready;
    return registration.pushManager.getSubscription();
  },

  /** Pide permiso, suscribe el dispositivo y registra la suscripción en el API; devuelve `null` si no se concede o falla. */
  async subscribeToPush(): Promise<PushSubscription | null> {
    try {
      const permission = await this.requestPermission();
      if (permission !== "granted") return null;

      const registration = await navigator.serviceWorker.ready;
      const applicationServerKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });

      await this.sendSubscriptionToServer(subscription);
      return subscription;
    } catch (error) {
      console.error("Error suscribiendo a push:", error);
      return null;
    }
  },

  /** Registra la suscripción en el API. POST `/api/push/subscribe`. */
  async sendSubscriptionToServer(subscription: PushSubscription): Promise<void> {
    const subscriptionJSON = subscription.toJSON();
    await apiClient.post(`${API_BASE_URL}/api/push/subscribe`, {
      endpoint: subscriptionJSON.endpoint,
      keys: subscriptionJSON.keys,
    });
  },

  /** Elimina la suscripción en el API y en el navegador; devuelve `false` si falla. DELETE `/api/push/unsubscribe`. */
  async unsubscribe(): Promise<boolean> {
    try {
      const subscription = await this.getExistingSubscription();
      if (!subscription) return true;

      await apiClient.delete(`${API_BASE_URL}/api/push/unsubscribe`, {
        data: { endpoint: subscription.endpoint },
      });

      await subscription.unsubscribe();
      return true;
    } catch (error) {
      console.error("Error desuscribiendo de push:", error);
      return false;
    }
  },
};
