import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import CustomCheckbox from "./CustomCheckbox";
import Button from "./Button";
import ConfirmModal from "./ConfirmModal";
import { lapizBlue, calendarPrimary, trashBlue } from "../../assets/svg-icons";
import { todoservice } from "../../services/todoService";
import { useAuth, useFormatDate } from "../../hooks";
import type { TodoPriority } from "../../interfaces";

/** Etiqueta de cada prioridad de tarea. */
const priorityLabels: Record<TodoPriority, string> = {
  high: "Alta",
  medium: "Media",
  low: "Baja",
};

interface TaskCardProps {
  id?: string;
  title: string;
  description?: string;
  goalTitle?: string | null;
  completed: boolean;
  isLocked?: boolean;
  /** Bloquea el checkbox y el botón "Hecho" (p. ej. tareas dentro de una meta completada). */
  isReadOnly?: boolean;
  dueDate?: Date | string | null;
  priority?: TodoPriority;
  onToggleComplete: (id: string, currentCompleted: boolean) => void;
  onDeleted?: (id: string) => void;
  className?: string;
  defaultExpanded?: boolean;
}

/** Tarjeta de tarea expandible con casilla de completado, datos de la tarea y acciones de edición y eliminación. */
export function TaskCard({
  id,
  title,
  description,
  goalTitle,
  completed,
  isLocked = false,
  isReadOnly = false,
  dueDate,
  priority,
  onToggleComplete,
  onDeleted,
  className = "",
  defaultExpanded = false,
}: TaskCardProps) {
  const [userExpanded, setUserExpanded] = useState<boolean | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const articleRef = useRef<HTMLElement>(null);
  const { user } = useAuth();
  const formattedDueDate = useFormatDate(dueDate, {
    kind: "calendarDate",
  });
  const isDone = completed || isLocked;
  const canEdit = Boolean(id) && !isDone;
  const canDelete = Boolean(id) && (!isDone || Boolean(user?.isAdmin));
  const isExpanded = userExpanded ?? defaultExpanded;

  useEffect(() => {
    if (!defaultExpanded || !isExpanded || !articleRef.current) return;
    articleRef.current.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [defaultExpanded, isExpanded]);

  const handleToggleExpand = () => {
    setUserExpanded((prev) => !(prev ?? defaultExpanded));
  };

  /** Elimina la tarea y avisa con `onDeleted`. */
  const handleDelete = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await todoservice.deleteTodo(id);
      onDeleted?.(id);
    } catch {
      console.error("Error al eliminar tarea");
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  return (
    <article
      ref={articleRef}
      className={`bg-white rounded-lg overflow-hidden min-w-0 ${
        isExpanded
          ? "shadow-[0px_4px_5px_0px_rgba(0,0,0,0.25)]"
          : "shadow-brand-glow"
      } ${className}`}
    >
      {!isExpanded ? (
        <div
          className="flex items-center justify-between p-5 cursor-pointer min-w-0"
          onClick={handleToggleExpand}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              handleToggleExpand();
            }
          }}
          role="button"
          tabIndex={0}
          aria-expanded={false}
          aria-label={`Expandir tarea ${title}`}
        >
          <div className="flex flex-col gap-1 flex-1 min-w-0 mr-4">
            <span className="font-body font-bold text-base text-tertiary truncate">
              {title}
            </span>
            {description && (
              <span className="font-body text-sm text-tertiary/70 line-clamp-2 break-words">
                {description}
              </span>
            )}
            {goalTitle && (
              <span className="w-fit mt-2 bg-secondary-dark rounded-lg text-center py-2 px-3 text-xs font-bold text-white truncate max-w-full">
                {goalTitle}
              </span>
            )}
          </div>
          <CustomCheckbox
            id={`task-${id}`}
            className="shrink-0"
            checked={completed}
            locked={isLocked}
            disabled={isReadOnly}
            onChange={(e) => {
              e.stopPropagation();
              if (id) onToggleComplete(id, completed);
            }}
            onClick={(e) => e.stopPropagation()}
            ariaLabel={
              isLocked
                ? `Tarea "${title}" completada`
                : isReadOnly
                  ? `Tarea "${title}" bloqueada porque la meta está completada`
                  : `Marcar tarea "${title}" como ${completed ? "incompleta" : "completa"}`
            }
          />
        </div>
      ) : (
        <div className="flex flex-col min-w-0 px-4 pt-6 pb-6">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <button
              type="button"
              className="font-body font-bold text-base text-tertiary text-left flex-1 min-w-0 break-words"
              onClick={handleToggleExpand}
              aria-expanded={true}
              aria-label={`Contraer tarea ${title}`}
            >
              {title}
            </button>
            <div className="flex items-center gap-3 shrink-0">
              {canEdit && (
                <Link
                  to={`/tasks/${id}/edit`}
                  className="hover:opacity-80 transition-opacity"
                  aria-label="Editar tarea"
                >
                  <img src={lapizBlue} alt="" aria-hidden="true" />
                </Link>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="hover:opacity-80 transition-opacity"
                  aria-label="Eliminar tarea"
                >
                  <img src={trashBlue} alt="" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          {description && (
            <p className="mt-3 font-body font-medium text-xs text-tertiary min-w-0 break-words">
              {description}
            </p>
          )}

          <div className="mt-7 flex items-center justify-between gap-2 min-w-0">
            {formattedDueDate.isValid && (
              <div className="flex items-center gap-1.5 min-w-0">
                <img
                  src={calendarPrimary}
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5 shrink-0"
                />
                <time
                  dateTime={formattedDueDate.iso}
                  className="text-sm font-bold text-primary whitespace-nowrap"
                >
                  {formattedDueDate.formatted}
                </time>
              </div>
            )}
            {priority && (
              <p className="text-sm font-body font-bold text-primary whitespace-nowrap shrink-0">
                Prioridad: {priorityLabels[priority]}
              </p>
            )}
          </div>

          {!isDone && !isReadOnly && id && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              fullWidth
              className="mt-4 h-[41px] rounded-[9px] text-base shadow-none hover:scale-100"
              onClick={() => onToggleComplete(id, completed)}
            >
              Hecho
            </Button>
          )}
        </div>
      )}

      {canDelete && (
        <ConfirmModal
          isOpen={isDeleteModalOpen}
          title="¿Eliminar tarea?"
          message={`¿Querés eliminar la tarea "${title}"? Esta acción no se puede deshacer.`}
          confirmText="Eliminar"
          variant="warning"
          loading={isDeleting}
          onConfirm={handleDelete}
          onClose={() => setIsDeleteModalOpen(false)}
        />
      )}
    </article>
  );
}
