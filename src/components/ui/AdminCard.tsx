import React from "react";
import { Link } from "react-router-dom";

interface AdminCardProps {
  to?: string;
  shadow?: string;
  bgColor: "bg-white" | "bg-secondary" | "bg-brand" | "bg-primary";
  textColor?: "text-neutral" | "text-tertiary";
  padding: string
  children: React.ReactNode;
  icon?: {
    src: string;
    alt: string;
    className: string;
  };
  hasHover?: boolean;
}

/** Tarjeta del panel de administración; es un enlace si se indica `to`. */
export default function AdminCard({
  to,
  bgColor,
  shadow,
  textColor = "text-tertiary",
  padding,
  children,
  icon,
  hasHover = true,
}: AdminCardProps) {
  const cardClasses = `
    relative flex flex-col items-center justify-center gap-1 overflow-hidden min-w-0 flex-1 ${bgColor} ${padding}
    ${shadow ?? "shadow-lg shadow-tertiary-dark/25"} rounded-lg text-center text-sm font-bold ${textColor}
    ${hasHover ? "hover:scale-110 transition-all ease-linear" : ""}
  `.trim();

  const content = (
    <>
      {icon && <img className={icon.className} src={icon.src} alt={icon.alt} />}
      <span>{children}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} viewTransition className={cardClasses}>
        {content}
      </Link>
    );
  }

  return <div className={cardClasses}>{content}</div>;
}
