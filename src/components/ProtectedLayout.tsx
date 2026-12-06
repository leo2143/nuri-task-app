import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useAuthState, useAuthActions, useAppNavigate } from "../hooks";
import { subscriptionService } from "../services/subscriptionService";
import Navbar from "./Navbar";
import Footer from "./Footer";
import OfflineBanner from "./OfflineBanner";
import { ToastHost } from "./ui";

/** Layout de las rutas autenticadas con barra superior, inferior, avisos y toasts. */
export default function ProtectedLayout() {
  const { user } = useAuthState();
  const { markWelcomeSeen } = useAuthActions();
  const navigate = useAppNavigate();
  const welcomePending =
    !!user?.subscription?.welcomePending &&
    !!user.emailVerified &&
    !!user.onboardingCompleted;

  // Lleva a la bienvenida Premium una sola vez por sesion, sin importar por donde volvio el usuario
  useEffect(() => {
    if (!welcomePending || !markWelcomeSeen()) return;

    subscriptionService.acknowledgeWelcome().catch((error) => {
      console.error("Error al confirmar bienvenida Premium:", error);
    });
    navigate("/subscription/success", { replace: true });
  }, [welcomePending, markWelcomeSeen, navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-neutral">
      <OfflineBanner />
      <ToastHost />
      <Navbar />

      <main className="flex-1 container mx-auto px-4 mt-28 pb-28">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
