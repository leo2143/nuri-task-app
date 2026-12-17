interface StatCardProps {
  label: string;
  value: number;
  icon: {
    src: string;
    alt: string;
  };
}

/** Tarjeta de estadística: etiqueta a la izquierda y valor destacado a la derecha. */
export default function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <div className="relative flex min-h-[101px] w-full items-center justify-between gap-4 overflow-hidden rounded-lg bg-white py-4 pl-12 pr-8 shadow-brand-glow">
      <img
        className="absolute -left-3.5 -top-3.5 w-[50px]"
        src={icon.src}
        alt={icon.alt}
      />
      <span className="max-w-[151px] text-base font-bold text-tertiary">
        {label}
      </span>
      <span className="text-[56px] font-bold leading-none text-primary">
        {value}
      </span>
    </div>
  );
}
