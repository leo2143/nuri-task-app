import { Link } from "react-router-dom";
import { StatusBadge } from "./StatusBadge";
import ProgressBar from "./ProgressBar";

type GoalStatus = "active" | "paused" | "completed";

interface GoalCardProps {
  id?: string;
  title: string;
  description?: string;
  status?: GoalStatus;
  progress?: number;
  className?: string;
}

/** Tarjeta de meta con título, estado, descripción y progreso; enlaza al detalle de la meta. */
export function GoalCard({
  id,
  title,
  description,
  status,
  progress,
  className = "",
}: GoalCardProps) {
  return (
    <Link to={id ? `/goals/${id}` : "#"} viewTransition className={className}>
      <div className="block bg-white p-5 rounded-lg shadow-brand-glow">
        <div className={`flex items-center justify-between gap-2${description  || progress !== undefined ? " mb-3" : ""}`}>
          <span className="text-base font-body font-bold text-tertiary truncate min-w-0 flex-1">
            {title}
          </span>
          {status && <StatusBadge status={status} />}
        </div>
        {description && (
          <p className="mb-3 text-sm text-tertiary opacity-75 line-clamp-2 break-words">{description}</p>
        )}
        {progress !== undefined && (
          <ProgressBar
            progress={progress}
            label="Progreso de la meta"
            variant="inline"
            height="lg"
            color="bg-brand"
            bgColor="bg-gray-300"
          />
        )}
      </div>
    </Link>
  );
}

