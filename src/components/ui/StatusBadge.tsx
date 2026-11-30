import { lock } from "../../assets/svg-icons";

type StatusType = "active" | "paused" | "completed";

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
  /** Shows a lock before the label when the goal is completed (read-only). */
  showLock?: boolean;
}

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  active: {
    label: "Activa",
    className: "bg-greenCheap-light text-greenCheap-dark",
  },
  paused: {
    label: "Pausada",
    className: "bg-yellowCheap text-yellow-800",
  },
  completed: {
    label: "Completada",
    className: "bg-blue-100 text-blue-800",
  },
};

export function StatusBadge({
  status,
  className = "",
  showLock = false,
}: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-[3px] px-4 py-1 rounded-full text-xs font-bold ${config.className} ${className}`}
    >
      {showLock && status === "completed" && (
        <img src={lock} alt="" aria-hidden="true" className="size-3 shrink-0" />
      )}
      {config.label}
    </span>
  );
}
