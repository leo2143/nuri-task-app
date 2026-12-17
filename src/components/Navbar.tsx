import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth, useToastState } from "../hooks";
import {
  nuriFire,
  hamburger,
  notification,
  starBrown,
  star,
  home,
  homeBrown,
  metrics,
  medalBrown,
  medal,
  metricBrown,
  checkBrown,
  checkBlue,
  profile,
  profileBrown,
  heartBrown,
  heart,
} from "../assets/svg-icons";
import MenuNavItem from "./MenuNavItem";
import BackButton from "./BackButton";
import SideDrawer from "./SideDrawer";
import { metricsService } from "../services/metricsService";
import { notificationApiService } from "../services/notificationApiService";

/** Barra superior de la app: racha, notificaciones sin leer y menú lateral de navegación. */
export default function Navbar() {
  const { user, isPremium } = useAuth();
  const { lastStreak } = useToastState();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const location = useLocation();
  const isHome = location.pathname === "/";

  const userId = user?._id;
  useEffect(() => {
    setCurrentStreak(0);
  }, [userId]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname !== "/") return;

    let cancelled = false;
    const loadStreak = async () => {
      try {
        const data = await metricsService.getUserStreak();
        if (cancelled) return;
        setCurrentStreak(data.currentStreak);
      } catch (error) {
        if (cancelled) return;
        console.error("Error loading streak:", error);
      }
    };
    void loadStreak();
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  useEffect(() => {
    if (lastStreak !== null) setCurrentStreak(lastStreak);
  }, [lastStreak]);

  useEffect(() => {
    const loadUnread = () => {
      notificationApiService
        .getUnreadCount()
        .then(setUnreadCount)
        .catch(() => {});
    };

    loadUnread();
    const interval = setInterval(loadUnread, 60_000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  return (
    <>
      <header className="bg-neutral text-neutral w-full fixed top-0 z-30 pt-8">
        <h1 className="sr-only">Nuri task</h1>
        <nav className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            {isHome ? (
              <>
                <div className="flex items-center gap-2">
                  <img
                    src={nuriFire}
                    alt="ícono de fuego de Nuri"
                    className="w-10 h-10"
                  />
                  <span className="font-heading text-tertiary text-4xl font-bold">
                    {currentStreak}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <Link
                    to="/notifications"
                    viewTransition
                    className="relative p-4"
                  >
                    <img
                      src={notification}
                      alt="ícono de notificaciones"
                      className="w-6 h-6"
                    />
                    {unreadCount > 0 && (
                      <span className="absolute top-2 right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Link>
                  <button className="p-4" onClick={() => setIsMenuOpen(true)}>
                    <img
                      src={hamburger}
                      alt="ícono de menú"
                      className="w-5 h-5"
                    />
                  </button>
                </div>
              </>
            ) : (
              <>
                <BackButton />
                <button className="p-4" onClick={() => setIsMenuOpen(true)}>
                  <img
                    src={hamburger}
                    alt="ícono de menú"
                    className="w-5 h-5"
                  />
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      <SideDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        ariaLabel="Menú"
      >
        <MenuNavItem to="/" icon={homeBrown} iconHover={home} label="Inicio" />
        <MenuNavItem
          to="/profile"
          icon={profileBrown}
          iconHover={profile}
          label="Perfil"
        />
        <MenuNavItem
          to="/tasks"
          icon={checkBrown}
          iconHover={checkBlue}
          label="Tareas"
        />
        <MenuNavItem
          to="/goals"
          icon={starBrown}
          iconHover={star}
          label="Metas"
        />
        <MenuNavItem
          to="/metrics"
          icon={metricBrown}
          iconHover={metrics}
          label="Métricas"
          showCrown={!isPremium}
        />
        <MenuNavItem
          to="/moodboard"
          icon={heartBrown}
          iconHover={heart}
          label="Moodboard"
          showCrown={!isPremium}
        />
        <MenuNavItem
          to="/achievements"
          icon={medalBrown}
          iconHover={medal}
          label="Logros"
        />
        {user?.isAdmin && (
          <MenuNavItem
            to="/admin"
            icon={profileBrown}
            iconHover={profile}
            label="Panel Administracion"
          />
        )}
      </SideDrawer>
    </>
  );
}
