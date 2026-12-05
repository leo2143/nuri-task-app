import { useState } from "react";
import type { GoalStatus } from "../interfaces";
import { pause, play } from "../assets/svg-icons";
import { ConfirmModal } from "./ui";

interface GoalPauseToggleProps {
  status: GoalStatus;
  disabled?: boolean;
  onPause: () => Promise<void> | void;
  onResume: () => Promise<void> | void;
}

/**
 * Pausar/Reanudar
 */
export default function GoalPauseToggle({
  status,
  disabled = false,
  onPause,
  onResume,
}: GoalPauseToggleProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"pause" | "resume">(
    "pause",
  );

  if (status === "completed") return null;

  const isPaused = status === "paused";
  const isResumeConfirm = confirmAction === "resume";

  /** Abre la confirmación según la acción que corresponde al estado actual. */
  const handleOpenConfirm = () => {
    setConfirmAction(isPaused ? "resume" : "pause");
    setIsConfirmOpen(true);
  };

  /** Ejecuta la pausa o la reanudación y cierra la confirmación. */
  const handleConfirm = async () => {
    try {
      await (isResumeConfirm ? onResume() : onPause());
    } finally {
      setIsConfirmOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpenConfirm}
        disabled={disabled}
        className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-60"
        aria-label={isPaused ? "Reanudar meta" : "Pausar meta"}
      >
        <img
          src={isPaused ? play : pause}
          alt=""
          aria-hidden="true"
          className="w-5 h-5 shrink-0"
        />
      </button>

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => void handleConfirm()}
        title={isResumeConfirm ? "¿La reanudamos?" : "¿La pausamos?"}
        message={
          isResumeConfirm
            ? "Tu meta vuelve a estar en curso, te enviaremos notificaciones."
            : "Tu meta sigue existiendo,\npodés reanudarla cuando quieras."
        }
        confirmText={isResumeConfirm ? "Reanudar" : "Pausar"}
        cancelText="Ahora no"
        variant={confirmAction}
        loading={disabled}
      />
    </>
  );
}
