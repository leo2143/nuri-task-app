import { useState, useEffect, useCallback } from "react";
import { pushNotificationService } from "../services/pushNotificationService";
import { useAuth } from "./useAuth";

/** Hook que expone el soporte, el permiso y el estado de suscripción a las notificaciones push, con las acciones para suscribir y desuscribir. */
export function useNotifications() {
  const { isAuthenticated } = useAuth();
  const [permission, setPermission] = useState<NotificationPermission>(
    "Notification" in window ? Notification.permission : "denied",
  );
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isSupported = pushNotificationService.isPushSupported();

  useEffect(() => {
    if (!isSupported || !isAuthenticated) return;

    void pushNotificationService.getExistingSubscription().then((sub) => {
      setIsSubscribed(!!sub);
    }).catch(() => {});
  }, [isSupported, isAuthenticated]);

  /** Suscribe el dispositivo a las notificaciones push; devuelve `true` si quedó suscripto. */
  const subscribe = useCallback(async () => {
    if (!isSupported) return false;
    setIsLoading(true);
    try {
      const subscription = await pushNotificationService.subscribeToPush();
      const success = !!subscription;
      setIsSubscribed(success);
      setPermission(Notification.permission);
      return success;
    } finally {
      setIsLoading(false);
    }
  }, [isSupported]);

  /** Cancela la suscripción push; devuelve `true` si se pudo cancelar. */
  const unsubscribe = useCallback(async () => {
    setIsLoading(true);
    try {
      const success = await pushNotificationService.unsubscribe();
      if (success) setIsSubscribed(false);
      return success;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    subscribe,
    unsubscribe,
  };
}
