import { NavLink } from "react-router-dom";
import { IconWrapper } from "./ui";
import { crown } from "../assets/svg-icons";

interface MenuNavItemProps {
  to: string;
  icon: string;
  iconHover: string;
  iconClass?: string;
  label?: string;
  whitHover?: boolean;
  whitelabel?: boolean;
  showCrown?: boolean;
  /** Muestra el ícono de hover mientras la ruta actual coincide con `to`. */
  highlightActive?: boolean;
  /** Solo marca activa la ruta exacta (para rutas raíz como `/`). */
  end?: boolean;
}

/** Elemento de navegación con ícono, ícono al pasar el cursor, etiqueta opcional e indicador premium. */
export default function MenuNavItem({
  to,
  icon,
  iconHover,
  iconClass = "",
  label,
  whitHover = true,
  whitelabel = true,
  showCrown = false,
  highlightActive = false,
  end = false,
}: MenuNavItemProps) {
  const hoverStyle = whitHover
    ? " hover:bg-brand hover:text-neutral transition-colors duration-200"
    : "";
  const labelStyle = whitelabel ? "block" : "hidden";
  return (
    <NavLink to={to} end={end} viewTransition>
      {({ isActive }) => {
        const showActive = highlightActive && isActive;
        return (
          <div
            className={`w-full flex items-center gap-2 text-tertiary rounded-2xl p-2 group ${hoverStyle}`}
          >
            <IconWrapper
              src={icon}
              alt={label || "label del ícono"}
              className={`${showActive ? "hidden" : "group-hover:hidden"} transition-all ${iconClass}`}
            />
            <IconWrapper
              src={iconHover}
              alt={label || "label del ícono"}
              className={`${showActive ? "block" : "hidden group-hover:block"} transition-all ${iconClass}`}
            />
            <span className={labelStyle}>{label}</span>
            {showCrown && (
              <span className="ml-auto flex items-center">
                <img src={crown} alt="" className="w-5 h-auto" />
                <span className="sr-only">Premium</span>
              </span>
            )}
          </div>
        );
      }}
    </NavLink>
  );
}
