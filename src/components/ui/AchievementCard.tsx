import ProgressBar from "./ProgressBar";
import { Avatar } from "./Avatar";
import type { IUserAchievement } from "../../interfaces";

interface AchievementCardProps {
  achievement: IUserAchievement;
}

/**
 * Tarjeta de logro con tres estados:
 * - bloqueado (premium + usuario free): gris, con título pero sin descripción; candado sobre el borde inferior del avatar, el título y la pastilla PRO debajo
 * - en progreso (locked/unlocked): saturado-0 + barra de progreso
 * - completado: color completo
 */
export default function AchievementCard({ achievement }: AchievementCardProps) {
  if (!achievement.isAccessible) {
    return (
      <article className="relative flex flex-col items-center justify-center min-h-full shadow-brand-achievement pt-5 pb-8 px-2 bg-white rounded-xl overflow-hidden saturate-0">
        <div className="absolute inset-0 bg-white/60" aria-hidden="true" />

        <div className="relative z-10">
          <div className="opacity-40">
            <Avatar imageUrl={achievement.imageUrl} name={achievement.title} size="md" />
          </div>
          <svg
            className="absolute left-1/2 -translate-x-1/2 bottom-[-6px] w-7 h-7 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>

        <h3 className="mt-3 text-base text-center">{achievement.title}</h3>

        <span className="relative z-10 mt-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
          PRO
        </span>
        <span className="sr-only">Logro premium bloqueado</span>
      </article>
    );
  }

  const { userProgress, imageUrl, title, description, targetCount } = achievement;
  const isCompleted = userProgress.status === "completed";
  const progressPercent =
    targetCount > 0
      ? Math.min(Math.round((userProgress.currentCount / targetCount) * 100), 100)
      : 0;

  return (
    <article
      className={`relative flex flex-col gap-3 items-center shadow-brand-achievement pt-5 pb-8 px-2 bg-white rounded-xl overflow-hidden
        ${!isCompleted ? "saturate-0" : ""}`}
    >
      <div className="flex flex-col gap-1 items-center">
        <Avatar imageUrl={imageUrl} name={title} size="md" />
        <h3 className="text-base text-center">{title}</h3>
      </div>

      <p className="text-center font-bold text-xs">{description}</p>

      {!isCompleted && (
        <div className="w-full px-2">
          <ProgressBar
            variant="inline"
            label="Progreso del logro"
            progress={progressPercent}
            showPercentage={false}
            height="sm"
          />
          <p className="text-center text-[10px] text-gray-400 mt-1">
            {userProgress.currentCount} / {targetCount}
          </p>
        </div>
      )}
    </article>
  );
}
