import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  ButtonLink,
  ProgressBar,
  ConfirmModal,
  TaskCard,
  GoalCard,
  StatusBadge,
  TabGroup,
  Spinner,
} from "../../components/ui";
import type {
  IGoal,
  ITodo,
  FilterConfig,
  FilterValues,
} from "../../interfaces";
import {
  useAppNavigate,
  useFetchByIdOffline,
  useFormatDate,
  useHttpError,
  useToastActions,
} from "../../hooks";
import { goalService } from "../../services/goalService";
import { todoservice } from "../../services/todoService";
import Loading from "../../components/Loading";
import FilterableList from "../../components/FilterableList";
import GoalPauseToggle from "../../components/GoalPauseToggle";
import { canCloseGoal } from "../../utils/canCloseGoal";
import {
  goalFilterConfig,
  matchesGoalDateFilters,
} from "../../utils/goalFilterConfig";
import { lapiz, calendar, trash, addButtonBrand } from "../../assets/svg-icons";

/** Pestañas del detalle de la meta. */
type TabType = "tasks" | "subgoals";

/** Agrega un punto final si el texto no termina en puntuación. */
function withTrailingPeriod(text: string): string {
  const trimmed = text.trimEnd();
  if (/[.!?…]$/.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed}.`;
}

/**
 * Mensaje del diálogo de reapertura. Si el padre directo también está
 * completado, se reabre en cascada y el texto lo nombra.
 */
/** Para qué se pide reabrir la meta: sumarle hijos o editarla. */
type ReopenIntent = "addChild" | "edit";

function buildReopenMessage(parentTitle: string | null, intent: ReopenIntent) {
  const cascade = parentTitle
    ? ` Como es parte de “${parentTitle}”, esa meta también se reabre.`
    : "";
  const outcome =
    intent === "edit"
      ? "vas a poder editarla"
      : "vas a poder sumar tareas y submetas";
  return `Tu meta vuelve a estar activa, ${outcome}.${cascade}`;
}

/** Detalle de una meta con su progreso, tareas y submetas, y acciones de pausar, cerrar, reabrir, editar y eliminar. */
export default function GoalDetail() {
  const navigate = useAppNavigate();
  const { notifyCompletion } = useToastActions();
  const [activeTab, setActiveTab] = useState<TabType>("tasks");
  const [tasks, setTasks] = useState<ITodo[]>([]);
  const [subGoals, setSubGoals] = useState<IGoal[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingSubGoals, setLoadingSubGoals] = useState(false);
  const [isFirstLoadTasks, setIsFirstLoadTasks] = useState(true);
  const [isFirstLoadSubGoals, setIsFirstLoadSubGoals] = useState(true);
  const [taskSearchTerm, setTaskSearchTerm] = useState("");
  const [subGoalSearchTerm, setSubGoalSearchTerm] = useState("");
  const [activeTaskFilters, setActiveTaskFilters] = useState<FilterValues>({});
  const [activeSubGoalFilters, setActiveSubGoalFilters] =
    useState<FilterValues>({});
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [localGoal, setLocalGoal] = useState<IGoal | null>(null);
  const [taskToConfirm, setTaskToConfirm] = useState<ITodo | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isClosingGoal, setIsClosingGoal] = useState(false);
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState("");
  const [isReopenModalOpen, setIsReopenModalOpen] = useState(false);
  const [isReopening, setIsReopening] = useState(false);
  const [reopenIntent, setReopenIntent] = useState<ReopenIntent>("addChild");
  const [reopenParentTitle, setReopenParentTitle] = useState<string | null>(
    null,
  );
  // Evita que un doble toque en "+" dispare dos consultas del padre
  const isPreparingReopenRef = useRef(false);
  const { handleError } = useHttpError();

  const taskFilterConfig: FilterConfig[] = useMemo(
    () => [
      {
        key: "priority",
        label: "Prioridad",
        type: "chips",
        options: [
          { value: "low", label: "Baja" },
          { value: "medium", label: "Media" },
          { value: "high", label: "Alta" },
        ],
      },
      {
        key: "completed",
        label: "Estado",
        type: "chips",
        options: [{ value: "true", label: "Completada" }],
      },
    ],
    [],
  );

  const {
    data: fetchedGoal,
    loading,
    errorMessage,
  } = useFetchByIdOffline<IGoal>({
    fetchFn: goalService.getGoalById,
    cacheKey: "goal",
  });

  // Sincronizar localGoal cuando se obtienen los datos
  useEffect(() => {
    if (fetchedGoal) {
      setLocalGoal(fetchedGoal);
    }
  }, [fetchedGoal]);

  const goal = localGoal;
  const isGoalCompleted = goal?.status === "completed";

  const dueDate = useFormatDate(goal?.dueDate, {
    kind: "calendarDate",
  });

  const goalId = fetchedGoal?._id;

  /**
   * Vuelve a pedir la meta para sincronizar progress tras completar o borrar una tarea.
   */
  const refreshGoal = useCallback(async () => {
    if (!goalId) return;
    try {
      const updatedGoal = await goalService.getGoalById(goalId);
      if (updatedGoal) setLocalGoal(updatedGoal);
    } catch (error) {
      console.error("Error al actualizar la meta:", error);
    }
  }, [goalId]);

  // Cargar tareas relacionadas
  useEffect(() => {
    if (activeTab !== "tasks" || !goalId) return;

    let cancelled = false;
    /** Trae las tareas de la meta. */
    const fetchTasks = async () => {
      setLoadingTasks(true);
      try {
        const tasksData = await goalService.getGoalTodos(goalId);
        if (cancelled) return;
        setTasks(tasksData);
      } catch (error) {
        if (cancelled) return;
        console.error("Error fetching tasks:", error);
      } finally {
        if (!cancelled) {
          setLoadingTasks(false);
          setIsFirstLoadTasks(false);
        }
      }
    };

    void fetchTasks();
    return () => {
      cancelled = true;
    };
  }, [goalId, activeTab]);

  // Cargar submetas
  useEffect(() => {
    if (activeTab !== "subgoals" || !goalId) return;

    let cancelled = false;
    /** Trae las submetas de la meta. */
    const fetchSubGoals = async () => {
      setLoadingSubGoals(true);
      try {
        const subGoalsData = await goalService.getSubGoals(goalId);
        if (cancelled) return;
        setSubGoals(subGoalsData);
      } catch (error) {
        if (cancelled) return;
        console.error("Error fetching subgoals:", error);
      } finally {
        if (!cancelled) {
          setLoadingSubGoals(false);
          setIsFirstLoadSubGoals(false);
        }
      }
    };

    void fetchSubGoals();
    return () => {
      cancelled = true;
    };
  }, [goalId, activeTab]);

  const handleToggleTaskComplete = useCallback(
    (taskId: string, currentCompleted: boolean) => {
      if (!currentCompleted) {
        const task = tasks.find((t) => t._id === taskId);
        if (task) setTaskToConfirm(task);
      }
    },
    [tasks],
  );

  /** Completa la tarea pendiente de confirmar, actualiza la meta y muestra los toasts de los eventos generados. */
  const handleConfirmTaskComplete = useCallback(async () => {
    if (!taskToConfirm?._id) return;
    setIsConfirming(true);
    try {
      const { events } = await todoservice.updateTodoState(
        taskToConfirm._id,
        true,
      );
      setTasks((prev) =>
        prev.map((task) =>
          task._id === taskToConfirm._id
            ? { ...task, completed: true, isLocked: true }
            : task,
        ),
      );
      notifyCompletion(events);
      await refreshGoal();
    } catch (error) {
      console.error("Error al completar tarea:", error);
    } finally {
      setIsConfirming(false);
      setTaskToConfirm(null);
    }
  }, [taskToConfirm, refreshGoal, notifyCompletion]);

  // Filtrar tareas localmente (búsqueda + filtros)
  const filteredTasks = useMemo(() => {
    let result = tasks;

    if (taskSearchTerm) {
      const searchLower = taskSearchTerm.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower),
      );
    }

    if (activeTaskFilters.priority) {
      result = result.filter(
        (task) => task.priority === activeTaskFilters.priority,
      );
    }

    if (String(activeTaskFilters.completed) === "true") {
      result = result.filter((task) => task.completed === true);
    }

    return result;
  }, [tasks, taskSearchTerm, activeTaskFilters]);

  // Filtrar submetas localmente (búsqueda + filtros)
  const filteredSubGoals = useMemo(() => {
    let result = subGoals;

    if (subGoalSearchTerm) {
      const searchLower = subGoalSearchTerm.toLowerCase();
      result = result.filter(
        (subGoal) =>
          subGoal.title.toLowerCase().includes(searchLower) ||
          subGoal.description?.toLowerCase().includes(searchLower),
      );
    }

    if (activeSubGoalFilters.status) {
      result = result.filter(
        (subGoal) => subGoal.status === activeSubGoalFilters.status,
      );
    }

    if (activeSubGoalFilters.priority) {
      result = result.filter(
        (subGoal) => subGoal.priority === activeSubGoalFilters.priority,
      );
    }

    result = result.filter((subGoal) =>
      matchesGoalDateFilters(subGoal.dueDate, activeSubGoalFilters),
    );

    return result;
  }, [subGoals, subGoalSearchTerm, activeSubGoalFilters]);

  // Render functions para FilterableList
  const renderTaskItem = useCallback(
    (task: ITodo) => (
      <TaskCard
        key={task._id}
        id={task._id}
        title={task.title}
        description={task.description}
        dueDate={task.dueDate}
        priority={task.priority}
        completed={task.completed}
        isLocked={task.isLocked}
        isReadOnly={isGoalCompleted}
        onToggleComplete={handleToggleTaskComplete}
        onDeleted={(taskId) => {
          setTasks((prev) => prev.filter((item) => item._id !== taskId));
          void refreshGoal();
        }}
      />
    ),
    [handleToggleTaskComplete, refreshGoal, isGoalCompleted],
  );

  const renderSubGoalItem = useCallback(
    (subGoal: IGoal) => (
      <GoalCard
        key={subGoal._id}
        id={subGoal._id}
        title={subGoal.title}
        description={subGoal.description}
        status={subGoal.status}
        progress={subGoal.progress}
      />
    ),
    [],
  );

  /** Cambia el estado de la meta y muestra los toasts de los eventos generados. */
  const handleStatusChange = async (
    newStatus: "active" | "paused" | "completed",
  ) => {
    if (!goal?._id) return;
    setUpdatingStatus(true);
    try {
      const { data: updatedGoal, events } = await goalService.updateGoalStatus(
        goal._id,
        newStatus,
      );
      setLocalGoal(updatedGoal);
      notifyCompletion(events);
    } catch (error) {
      setErrorModalMessage(handleError(error));
      setIsErrorModalOpen(true);
    } finally {
      setUpdatingStatus(false);
    }
  };

  /** Marca la meta como completada. */
  const handleConfirmCloseGoal = async () => {
    if (!goal?._id) return;
    setIsClosingGoal(true);
    try {
      const { data: updatedGoal, events } = await goalService.updateGoalStatus(
        goal._id,
        "completed",
      );
      setLocalGoal(updatedGoal);
      setIsCloseModalOpen(false);
      notifyCompletion(events);
    } catch (error) {
      setIsCloseModalOpen(false);
      setErrorModalMessage(handleError(error));
      setIsErrorModalOpen(true);
    } finally {
      setIsClosingGoal(false);
    }
  };

  /**
   * En una meta completada, "+", "Agregar SubMeta" y editar piden reabrirla primero.
   * Solo se nombra el padre directo, y solo si también está completado.
   */
  const handleRequestReopen = async (intent: ReopenIntent = "addChild") => {
    if (!goal || isPreparingReopenRef.current) return;
    isPreparingReopenRef.current = true;
    try {
      setReopenIntent(intent);
      setReopenParentTitle(null);
      const parentId =
        typeof goal.parentGoalId === "string"
          ? goal.parentGoalId
          : goal.parentGoalId?._id;
      if (parentId) {
        try {
          const parent = await goalService.getGoalById(parentId);
          if (parent?.status === "completed") {
            setReopenParentTitle(parent.title);
          }
        } catch (error) {
          // Sin el dato del padre no se puede garantizar la frase de cascada: el diálogo se muestra sin ella
          console.error("Error al consultar la meta padre:", error);
        }
      }
      setIsReopenModalOpen(true);
    } finally {
      isPreparingReopenRef.current = false;
    }
  };

  /** Reabre la meta completada y recarga sus datos; si se pidió para editar, abre el formulario. */
  const handleConfirmReopen = async () => {
    if (!goal?._id) return;
    setIsReopening(true);
    try {
      const { goal: reopenedGoal } = await goalService.reopenGoal(goal._id);
      setLocalGoal((prev) =>
        prev ? { ...prev, ...reopenedGoal } : reopenedGoal,
      );
      setIsReopenModalOpen(false);
      if (reopenIntent === "edit") {
        navigate(`/goals/${goal._id}/edit`);
        return;
      }
      await refreshGoal();
    } catch (error) {
      setIsReopenModalOpen(false);
      setErrorModalMessage(handleError(error));
      setIsErrorModalOpen(true);
      await refreshGoal();
    } finally {
      setIsReopening(false);
    }
  };

  const showCloseCta = canCloseGoal(goal);
  const isTabFirstLoading =
    activeTab === "tasks"
      ? loadingTasks && isFirstLoadTasks
      : loadingSubGoals && isFirstLoadSubGoals;

  /** Elimina la meta y vuelve al listado. */
  const handleDeleteGoal = async () => {
    if (!goal?._id) return;

    try {
      await goalService.deleteGoal(goal._id);
      navigate("/goals", {
        replace: true,
        state: { message: "Meta eliminada exitosamente" },
      });
    } catch (err) {
      console.error("Error al eliminar meta:", err);
    }
  };

  /** Etiqueta en español de la prioridad. */
  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "high":
        return "Alta";
      case "medium":
        return "Media";
      case "low":
        return "Baja";
      default:
        return priority;
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!goal) {
    return (
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="font-heading font-bold text-tertiary mb-4">
          Meta no encontrada
        </h2>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="font-body text-red-600">{errorMessage}</p>
        </div>
      </div>
    );
  }

  const createChildPath =
    activeTab === "tasks"
      ? `/tasks/new?goalId=${goal._id}`
      : `/goals/new?parentGoalId=${goal._id}`;
  const createChildLabel =
    activeTab === "tasks" ? "Crear tarea" : "Crear meta asociada";
  const createChildIcon = (
    <img
      src={addButtonBrand}
      alt=""
      aria-hidden="true"
      width={30}
      height={30}
      className="block size-[30px]"
    />
  );
  const editIcon = (
    <img
      src={lapiz}
      alt=""
      aria-hidden="true"
      className="w-5 h-5 shrink-0 invert brightness-0"
    />
  );
  const createChildClassName =
    "flex size-[30px] items-center justify-center hover:opacity-80 transition-opacity";
  const createChildAction = isGoalCompleted ? (
    <button
      type="button"
      onClick={() => void handleRequestReopen()}
      className={createChildClassName}
      aria-label={createChildLabel}
    >
      {createChildIcon}
    </button>
  ) : (
    <Link
      to={createChildPath}
      className={createChildClassName}
      aria-label={createChildLabel}
    >
      {createChildIcon}
    </Link>
  );

  return (
    <section className="max-w-4xl mx-auto flex flex-col">
      <div className="bg-secondary-dark rounded-lg p-5 text-white flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <StatusBadge status={goal.status} showLock />
          <div className="flex items-center gap-3 shrink-0">
            {isGoalCompleted ? (
              <button
                type="button"
                onClick={() => void handleRequestReopen("edit")}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                aria-label="Editar meta"
              >
                {editIcon}
              </button>
            ) : (
              <Link
                to={`/goals/${goal._id}/edit`}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                aria-label="Editar meta"
              >
                {editIcon}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
              aria-label="Eliminar meta"
            >
              <img
                src={trash}
                alt=""
                aria-hidden="true"
                className="w-5 h-5 shrink-0"
              />
            </button>
            <GoalPauseToggle
              status={goal.status}
              disabled={updatingStatus}
              onPause={() => handleStatusChange("paused")}
              onResume={() => handleStatusChange("active")}
            />
          </div>
        </div>
        <div className="flex flex-col gap-4 ">
          <h2 className="text-xl font-heading font-bold text-brand min-w-0 break-words">
            {goal.title}
          </h2>

          <p className="text-base text-white leading-relaxed min-w-0 break-words">
            {withTrailingPeriod(goal.description || "Sin descripción")}
            {goal.reason && (
              <>
                <br />
                {withTrailingPeriod(goal.reason)}
              </>
            )}
          </p>
          <div className=" flex items-center justify-between">
            {dueDate.isValid && (
              <div className="flex items-center gap-2">
                <img
                  src={calendar}
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5"
                />
                <time
                  dateTime={dueDate.iso}
                  className="text-sm font-bold text-brand"
                >
                  {dueDate.formatted}
                </time>
              </div>
            )}
            <span className="text-sm font-bold text-brand">
              Prioridad: {getPriorityLabel(goal.priority)}
            </span>
          </div>

          <div className=" -mx-2.5">
            <ProgressBar
              progress={goal.progress}
              label="Progreso de la meta"
              variant="inline"
              height="xl"
              color="bg-brand"
              bgColor="bg-[#D2D2D2]"
            />
          </div>

          {showCloseCta && (
            <div className="mt-2 -mx-2.5">
              <Button
                type="button"
                variant="onDark"
                size="sm"
                fullWidth
                className="h-10 !rounded-[9px] border-2 border-solid border-primary !bg-neutral !text-base !text-primary shadow-none hover:scale-100 hover:!bg-neutral-dark"
                disabled={updatingStatus || isClosingGoal}
                onClick={() => setIsCloseModalOpen(true)}
              >
                Finalizar
              </Button>
            </div>
          )}
        </div>
      </div>

      {isGoalCompleted ? (
        <Button
          variant="primary"
          fullWidth
          size="sm"
          icon="add"
          className="mt-3 h-[42px] rounded-[9px] text-base shadow-none hover:scale-100 [&_img]:size-6 [&_img]:left-5"
          onClick={() => void handleRequestReopen()}
        >
          Agregar SubMeta
        </Button>
      ) : (
        <ButtonLink
          to={`/goals/${goal._id}/new/subgoal`}
          variant="primary"
          fullWidth
          size="sm"
          icon="add"
          className="mt-3 h-[42px] rounded-[9px] text-base shadow-none hover:scale-100 [&_img]:size-6 [&_img]:left-5"
        >
          Agregar SubMeta
        </ButtonLink>
      )}

      <div className="flex flex-col gap-5 mt-5">
        <TabGroup
          tabs={[
            { id: "tasks", label: "Tareas" },
            { id: "subgoals", label: "SubMetas" },
          ]}
          activeTab={activeTab}
          onTabChange={(tabId) => setActiveTab(tabId as TabType)}
        />

        {/* Primera carga de una pestaña: spinner en el lugar de la lista, no el loader de pantalla completa */}
        {isTabFirstLoading && (
          <div className="flex justify-center py-10">
            <Spinner size="lg" />
          </div>
        )}

        {activeTab === "tasks" && !isTabFirstLoading && (
          <FilterableList
            data={filteredTasks}
            loading={loadingTasks}
            errorMessage=""
            isEmpty={filteredTasks.length === 0}
            searchTerm={taskSearchTerm}
            onSearchChange={setTaskSearchTerm}
            searchPlaceholder="Buscar tarea..."
            renderItem={renderTaskItem}
            emptyStateName="Tareas"
            isFirstLoad={isFirstLoadTasks}
            filterConfig={taskFilterConfig}
            activeFilters={activeTaskFilters}
            onFiltersChange={setActiveTaskFilters}
            headerAction={createChildAction}
          />
        )}

        {activeTab === "subgoals" && !isTabFirstLoading && (
          <FilterableList
            data={filteredSubGoals}
            loading={loadingSubGoals}
            errorMessage=""
            isEmpty={filteredSubGoals.length === 0}
            searchTerm={subGoalSearchTerm}
            onSearchChange={setSubGoalSearchTerm}
            searchPlaceholder="Buscar meta..."
            renderItem={renderSubGoalItem}
            emptyStateName="Metas"
            isFirstLoad={isFirstLoadSubGoals}
            filterConfig={goalFilterConfig}
            activeFilters={activeSubGoalFilters}
            onFiltersChange={setActiveSubGoalFilters}
            headerAction={createChildAction}
          />
        )}
      </div>

      {/* Modal de Confirmación de Eliminación */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="¿Eliminar meta?"
        message={`¿Querés eliminar la meta "${goal.title}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        variant="danger"
        onConfirm={handleDeleteGoal}
        onClose={() => setIsDeleteModalOpen(false)}
      />

      <ConfirmModal
        isOpen={!!taskToConfirm}
        onClose={() => setTaskToConfirm(null)}
        onConfirm={handleConfirmTaskComplete}
        title="¡Genial!"
        message="¿Completaste esta tarea? ¡Eso es un gran paso!"
        confirmText="¡Sí, la hice!"
        cancelText="Todavía no"
        variant="success"
        loading={isConfirming}
      />

      <ConfirmModal
        isOpen={isCloseModalOpen}
        onClose={() => setIsCloseModalOpen(false)}
        onConfirm={handleConfirmCloseGoal}
        title="¿Finalizar meta?"
        message="Completaste los pasos. ¿La damos por finalizada?"
        confirmText="Finalizar"
        cancelText="Todavía no"
        variant="success"
        loading={isClosingGoal}
      />

      <ConfirmModal
        isOpen={isReopenModalOpen}
        onClose={() => setIsReopenModalOpen(false)}
        onConfirm={() => void handleConfirmReopen()}
        title="¿La reabrimos?"
        message={buildReopenMessage(reopenParentTitle, reopenIntent)}
        confirmText="Reabrir"
        cancelText="Ahora no"
        variant="reopen"
        loading={isReopening}
      />

      <ConfirmModal
        isOpen={isErrorModalOpen}
        onClose={() => setIsErrorModalOpen(false)}
        onConfirm={() => setIsErrorModalOpen(false)}
        title="¡Ups!"
        message={errorModalMessage}
        confirmText="Aceptar"
        cancelText=""
        variant="danger"
        loading={false}
      />
    </section>
  );
}
