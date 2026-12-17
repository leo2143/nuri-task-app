import { useEffect, useState } from "react";
import { useAuth, useAppNavigate } from "../../hooks";
import { ButtonLink } from "../../components/ui";
import Loading from "../../components/Loading";
import { nuriLentes } from "../../assets/ilustrations";

/** Cantidad máxima de consultas del estado de la suscripción. */
const MAX_RETRIES = 10;
/** Espera, en milisegundos, entre consultas del estado de la suscripción. */
const RETRY_DELAY_MS = 5000;

/** Pantalla de retorno del pago: consulta el estado de la suscripción hasta que se activa o se agotan los reintentos. */
export default function SubscriptionCallback() {
  const { refreshSubscription, isPremium } = useAuth();
  const navigate = useAppNavigate();
  const [checking, setChecking] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let retries = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    async function checkStatus() {
      await refreshSubscription();
      retries++;
    }

    async function poll() {
      await checkStatus();
      if (cancelled) return;

      if (retries >= MAX_RETRIES) {
        setChecking(false);
        setFailed(true);
        return;
      }

      timeoutId = setTimeout(poll, RETRY_DELAY_MS);
    }

    void poll();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [refreshSubscription]);

  useEffect(() => {
    if (isPremium && checking) {
      setChecking(false);
      navigate("/subscription/success", { replace: true });
    }
  }, [isPremium, checking, navigate]);

  if (checking) {
    return (
      <section className="flex flex-col items-center justify-center gap-6 text-center">
        <Loading />
        <p className="text-sm text-gray-600 font-body">
          Estamos verificando tu pago con Mercado Pago...
        </p>
      </section>
    );
  }

  if (failed) {
    return (
      <section className="flex flex-col items-center justify-center gap-6 text-center">
        <img
          src={nuriLentes}
          alt="Nuri procesando"
          className="w-32 h-32"
        />
        <h2 className="font-heading font-bold text-tertiary text-xl">
          Tu pago está siendo procesado
        </h2>
        <p className="text-gray-700 text-sm max-w-sm font-body">
          Mercado Pago puede tardar unos minutos en confirmar el pago. Una vez
          confirmado, las funcionalidades premium se activarán automáticamente.
        </p>
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <ButtonLink to="/" variant="primary" fullWidth>
            Ir al inicio
          </ButtonLink>
          <ButtonLink to="/subscription" variant="secondary" fullWidth>
            Ver planes
          </ButtonLink>
        </div>
      </section>
    );
  }

  return null;
}
