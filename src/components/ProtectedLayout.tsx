import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useAuthState, useAppNavigate } from "../hooks";
import Navbar from "./Navbar";
import Footer from "./Footer";
import OfflineBanner from "./OfflineBanner";
import { ToastHost } from "./ui";

/** Layout de las rutas autenticadas con barra superior, inferior, avisos y toasts. */
export default function ProtectedLayout() {
  const { user } = useAuthState();
  const navigate = useAppNavigate();
  const welcomePending =
    !!user?.subscription?.welcomePending &&
    !!user.emailVerified &&
    !!user.onboardingCompleted;

  // Lleva a la bienvenida Premium pendiente, sin importar por donde volvio el usuario
  useEffect(() => {
    if (!welcomePending) return;

    navigate("/subscription/success", { replace: true });
  }, [welcomePending, navigate]);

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
