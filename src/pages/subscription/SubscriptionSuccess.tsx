import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { ButtonLink } from "../../components/ui";
import { useAuthActions, useAuthState } from "../../hooks";
import { subscriptionService } from "../../services/subscriptionService";
import nuriTaskIcon from "../../assets/ilustrations/nuri-task-icon.svg";

/** Pantalla de confirmación de la suscripción activada; se muestra una sola vez por activación y, si no está pendiente, redirige a la suscripción. */
export default function SubscriptionSuccess() {
  const { user } = useAuthState();
  const { markWelcomeSeen } = useAuthActions();
  // Conserva el valor inicial: al marcarla como vista, welcomePending pasa a false
  const [showWelcome] = useState(() => !!user?.subscription?.welcomePending);

  useEffect(() => {
    if (!showWelcome || !markWelcomeSeen()) return;

    subscriptionService.acknowledgeWelcome().catch((error) => {
      console.error("Error al confirmar bienvenida Premium:", error);
    });
  }, [showWelcome, markWelcomeSeen]);

  if (!showWelcome) {
    return <Navigate to="/subscription" replace />;
  }

  return (
    <section className="flex flex-col items-center justify-center gap-6 text-center">
      <img
        src={nuriTaskIcon}
        alt="Nuri celebrando"
        className="w-40 h-40"
      />

      <h2 className="font-heading font-bold text-tertiary text-2xl">
        ¡Bienvenido a Premium!
      </h2>
      <p className="text-gray-700 text-sm max-w-sm">
        Tu suscripción fue activada correctamente. Ahora tenés acceso a todas
        las funcionalidades: moodboard, métricas completas, logros avanzados y
        metas ilimitadas.
      </p>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <ButtonLink to="/" variant="primary" fullWidth>
          Ir al inicio
        </ButtonLink>
        <ButtonLink to="/moodboard" variant="secondary" fullWidth>
          Explorar moodboard
        </ButtonLink>
      </div>
    </section>
  );
}
