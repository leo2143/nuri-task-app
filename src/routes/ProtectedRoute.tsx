import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks";
import Loading from "../components/Loading";

/** Ruta que exige sesión iniciada, email verificado y onboarding completado. */
export default function ProtectedRoute() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (!user?.emailVerified && location.pathname !== "/verify-email-pending") {
    return <Navigate to="/verify-email-pending" replace />;
  }

  if (!user?.onboardingCompleted && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
