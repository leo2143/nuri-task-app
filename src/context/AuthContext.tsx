import {
  createContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";
import type { ReactNode } from "react";
import type { IAuthUser, IUserProfile } from "../interfaces";
import { offlineStorage } from "../utils/offlineStorage";
import { subscriptionService } from "../services/subscriptionService";
import { userService } from "../services/userService";
import { setSessionExpiredHandler } from "../config/axios";

export interface AuthState {
  user: IAuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isPremium: boolean;
}

export interface AuthActions {
  login: (user: IAuthUser) => void;
  logout: () => Promise<void>;
  updateUser: (user: IAuthUser) => void;
  refreshSubscription: () => Promise<void>;
  markWelcomeSeen: () => boolean;
}

export type AuthContextType = AuthState & AuthActions;

/**
 * Perfil de API → usuario de sesión (sin JWT).
 */
function toAuthUser(profile: IUserProfile): IAuthUser {
  return {
    _id: profile._id,
    name: profile.name,
    email: profile.email,
    isAdmin: !!profile.isAdmin,
    googleId: profile.googleId,
    profileImageUrl: profile.profileImageUrl ?? undefined,
    subscription: profile.subscription
      ? {
          isActive: profile.subscription.isActive,
          cancelledAt: profile.subscription.cancelledAt,
          welcomePending: profile.subscription.welcomePending,
        }
      : undefined,
    onboardingCompleted: profile.onboardingCompleted,
    emailVerified: profile.emailVerified,
    hasPassword: profile.hasPassword,
  };
}

/** Fuerza welcomePending en false cuando la bienvenida ya se atendió en la sesión. */
function withWelcomeGate(user: IAuthUser, handled: boolean): IAuthUser {
  if (!handled || !user.subscription?.welcomePending) return user;
  return {
    ...user,
    subscription: { ...user.subscription, welcomePending: false },
  };
}

const AuthStateContext = createContext<AuthState | undefined>(undefined);
const AuthActionsContext = createContext<AuthActions | undefined>(undefined);

export { AuthStateContext, AuthActionsContext };

/** Proveedor de sesión: hidrata el usuario desde el perfil y expone el estado y las acciones de autenticación. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<IAuthUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const welcomeHandledRef = useRef(false);
  const userRef = useRef<IAuthUser | null>(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      offlineStorage.clear();
      welcomeHandledRef.current = false;
      setUser(null);
      setIsAuthenticated(false);
    });

    let cancelled = false;

    /** Consulta el perfil de la sesión y actualiza el usuario autenticado. */
    const hydrateSession = async () => {
      try {
        const profile = await userService.getSessionProfile();
        if (cancelled) return;

        if (profile) {
          const authUser = withWelcomeGate(
            toAuthUser(profile),
            welcomeHandledRef.current,
          );
          setUser(authUser);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void hydrateSession();

    return () => {
      cancelled = true;
      setSessionExpiredHandler(() => {});
    };
  }, []);

  /** Guarda el usuario en la sesión. */
  const login = useCallback((userData: IAuthUser) => {
    setUser(withWelcomeGate(userData, welcomeHandledRef.current));
    setIsAuthenticated(true);
  }, []);

  /** Cierra la sesión en el API y limpia el estado local y el almacenamiento offline. */
  const logout = useCallback(async () => {
    try {
      await userService.logout();
    } catch (error) {
      console.error("Error al cerrar sesión en el API:", error);
    }
    offlineStorage.clear();
    welcomeHandledRef.current = false;
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  /** Reemplaza el usuario de la sesión sin alterar el estado de autenticación. */
  const updateUser = useCallback((userData: IAuthUser) => {
    setUser(withWelcomeGate(userData, welcomeHandledRef.current));
  }, []);

  /** Actualiza en el usuario el estado de la suscripción consultando el API. */
  const refreshSubscription = useCallback(async () => {
    try {
      const data = await subscriptionService.getStatus();
      setUser((prevUser) =>
        prevUser
          ? {
              ...prevUser,
              subscription: {
                isActive: data.subscription.isActive,
                cancelledAt: data.subscription.cancelledAt,
                welcomePending:
                  !welcomeHandledRef.current &&
                  !!data.subscription.welcomePending,
              },
            }
          : prevUser,
      );
    } catch (error) {
      console.error("Error al refrescar suscripción:", error);
    }
  }, []);

  /** Marca la bienvenida Premium como atendida en la sesión; devuelve false si ya lo estaba. */
  const markWelcomeSeen = useCallback(() => {
    if (welcomeHandledRef.current) return false;
    welcomeHandledRef.current = true;
    setUser((prevUser) =>
      prevUser ? withWelcomeGate(prevUser, true) : prevUser,
    );
    return true;
  }, []);

  // Refresca la suscripción al volver a la pestaña para detectar un pago confirmado o el fin del período pagado
  useEffect(() => {
    const handleVisibility = () => {
      const current = userRef.current;
      if (
        document.visibilityState !== "visible" ||
        !current ||
        current.isAdmin ||
        (current.subscription?.isActive && !current.subscription.cancelledAt)
      ) {
        return;
      }
      void refreshSubscription();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [refreshSubscription]);

  const isPremium = !!user?.isAdmin || !!user?.subscription?.isActive;

  const stateValue = useMemo<AuthState>(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      isPremium,
    }),
    [user, isAuthenticated, isLoading, isPremium],
  );

  const actionsValue = useMemo<AuthActions>(
    () => ({
      login,
      logout,
      updateUser,
      refreshSubscription,
      markWelcomeSeen,
    }),
    [login, logout, updateUser, refreshSubscription, markWelcomeSeen],
  );

  return (
    <AuthStateContext.Provider value={stateValue}>
      <AuthActionsContext.Provider value={actionsValue}>
        {children}
      </AuthActionsContext.Provider>
    </AuthStateContext.Provider>
  );
}
