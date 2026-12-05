interface IconWrapperProps {
  src: string;
  alt: string;
  className?: string;
}

/** Contenedor de tamaño fijo para un ícono. */
export default function IconWrapper({
  src,
  alt,
  className = "",
}: IconWrapperProps) {
  return (
    <div className={`p-4 w-[50px] h-[50px] ${className}`}>
      <img src={src} alt={alt} className="w-full h-full object-contain" />
    </div>
  );
}
