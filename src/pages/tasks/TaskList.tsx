import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { ButtonLink, TaskCard, ConfirmModal } from "../../components/ui";
import type {
  ITodo,
  ITodoFilters,
  FilterConfig,
  FilterValues,
  TodoPriority,
} from "../../interfaces";
import { useFilterableList, useToastActions } from "../../hooks";
import { todoservice } from "../../services/todoService";
import FilterableList from "../../components/FilterableList";

/** Cantidad de tareas por página. */
const ITEMS_PER_PAGE = 5;

/** Listado paginado de tareas con búsqueda y filtros; resalta y fija arriba la tarea indicada en la URL. */
export default function TaskList() {
  const [searchParams] = useSearchParams();
  const { id: pathTaskId } = useParams<{ id: string }>();
  const highlightedTaskId = searchParams.get("task") || pathTaskId || null;

  const initialFilters = useMemo(() => {
    const filters: FilterValues = {};
    const dueDateFrom = searchParams.get("dueDateFrom");
    const dueDateTo = searchParams.get("dueDateTo");
    const priority = searchParams.get("priority");

    if (searchParams.get("completed") === "true") filters.completed = true;
    if (dueDateFrom) filters.dueDateFrom = dueDateFrom;
    if (dueDateTo) filters.dueDateTo = dueDateTo;
    if (priority === "low" || priority === "medium" || priority === "high") {
      filters.priority = priority as TodoPriority;
    }

    return filters;
  }, [searchParams]);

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
      { key: "completed", label: "Completadas", type: "toggle" },
      { key: "dueDateFrom", label: "Fecha desde", type: "date" },
      { key: "dueDateTo", label: "Fecha hasta", type: "date" },
    ],
    [],
  );

  const { notifyCompletion } = useToastActions();

  const filterableList = useFilterableList<ITodo, ITodoFilters>({
    fetchFn: todoservice.gettodos,
    buildFilters: (searchTerm, pagination, activeFilters) => ({
      search: searchTerm || undefined,
      completed: activeFilters?.completed === true,
      priority: activeFilters?.priority as ITodoFilters["priority"],
      dueDateFrom: activeFilters?.dueDateFrom as string | undefined,
      dueDateTo: activeFilters?.dueDateTo as string | undefined,
      limit: pagination?.limit,
      cursor: pagination?.cursor,
    }),
    pagination: { enabled: true, limit: ITEMS_PER_PAGE },
    initialFilters,
  });

  const isCompletedView = filterableList.activeFilters?.completed === true;

  const [localTaskStates, setLocalTaskStates] = useState<
    Record<string, boolean>
  >({});
  const [lockedTasks, setLockedTasks] = useState<Record<string, boolean>>({});
  const [taskToConfirm, setTaskToConfirm] = useState<ITodo | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [deletedIds, setDeletedIds] = useState<Record<string, true>>({});
  const [pinnedTask, setPinnedTask] = useState<ITodo | null>(null);

  useEffect(() => {
    setLocalTaskStates({});
  }, [filterableList.data]);

  useEffect(() => {
    if (!highlightedTaskId) {
      setPinnedTask(null);
      return;
    }

    if (filterableList.loading) return;

    const alreadyVisible = filterableList.data.some(
      (task) => task._id === highlightedTaskId,
    );
    if (alreadyVisible) {
      setPinnedTask(null);
      return;
    }

    let cancelled = false;
    /** Trae la tarea resaltada cuando no está en la página cargada. */
    const fetchPinnedTask = async () => {
      try {
        const task = await todoservice.getTodoById(highlightedTaskId);
        if (!cancelled && task) setPinnedTask(task);
      } catch {
        if (!cancelled) setPinnedTask(null);
      }
    };

    void fetchPinnedTask();
    return () => {
      cancelled = true;
    };
  }, [highlightedTaskId, filterableList.loading, filterableList.data]);

  const visibleTasks = useMemo(() => {
    const filtered = filterableList.data.filter(
      (task) => !task._id || !deletedIds[task._id],
    );

    if (
      pinnedTask?._id &&
      !deletedIds[pinnedTask._id] &&
      !filtered.some((task) => task._id === pinnedTask._id)
    ) {
      return [pinnedTask, ...filtered];
    }

    return filtered;
  }, [filterableList.data, deletedIds, pinnedTask]);

  const handleToggleComplete = useCallback(
    (taskId: string, currentCompleted: boolean) => {
      if (!currentCompleted) {
        const task = visibleTasks.find((item) => item._id === taskId);
        if (task) setTaskToConfirm(task);
      }
    },
    [visibleTasks],
  );

  /** Completa la tarea pendiente de confirmar y muestra los toasts de los eventos generados. */
  const handleConfirmComplete = useCallback(async () => {
    if (!taskToConfirm?._id) return;
    setIsConfirming(true);
    try {
      const { events } = await todoservice.updateTodoState(
        taskToConfirm._id,
        true,
      );
      setLocalTaskStates((prev) => ({ ...prev, [taskToConfirm._id!]: true }));
      setLockedTasks((prev) => ({ ...prev, [taskToConfirm._id!]: true }));
      notifyCompletion(events);
    } catch (err) {
      console.error("Error al completar tarea:", err);
    } finally {
      setIsConfirming(false);
      setTaskToConfirm(null);
    }
  }, [taskToConfirm, notifyCompletion]);

  /** Estado de completado de la tarea, priorizando el cambio local. */
  const getTaskCompleted = (task: ITodo): boolean => {
    return localTaskStates[task._id!] ?? task.completed;
  };

  /** Indica si la tarea está bloqueada, priorizando el cambio local. */
  const getTaskLocked = (task: ITodo): boolean => {
    return lockedTasks[task._id!] ?? task.isLocked ?? false;
  };

  /** Tarjeta de una tarea del listado. */
  const renderTaskItem = (task: ITodo) => (
    <TaskCard
      key={task._id}
      id={task._id}
      title={task.title}
      description={task.description}
      goalTitle={task.goalTitle}
      isReadOnly={task.goalStatus === "completed"}
      dueDate={task.dueDate}
      priority={task.priority}
      completed={getTaskCompleted(task)}
      isLocked={getTaskLocked(task)}
      defaultExpanded={task._id === highlightedTaskId}
      onToggleComplete={handleToggleComplete}
      onDeleted={(taskId) =>
        setDeletedIds((prev) => ({ ...prev, [taskId]: true }))
      }
    />
  );

  return (
    <div className="flex flex-col gap-8 justify-center">
      <div className="flex flex-col gap-4 justify-center">
        <h2 className="font-heading font-bold text-tertiary">
          {isCompletedView ? "Tareas Completadas" : "Mis Tareas"}
        </h2>
        {!isCompletedView && (
          <p className="font-body font-medium text-sm leading-5 text-black">
            Organizá tus tareas y avanzá paso a paso
          </p>
        )}

        {!isCompletedView && (
          <ButtonLink to="/tasks/new" variant="primary" fullWidth icon="add">
            Agregar Nueva Tarea
          </ButtonLink>
        )}
      </div>

      <FilterableList
        {...filterableList}
        data={visibleTasks}
        isEmpty={visibleTasks.length === 0 && !filterableList.loading}
        onSearchChange={filterableList.setSearchTerm}
        searchPlaceholder="Buscar tarea..."
        renderItem={renderTaskItem}
        emptyStateName="Tareas"
        loadMoreText="Cargar más tareas"
        loadingMoreText="Cargando más tareas..."
        filterConfig={taskFilterConfig}
        activeFilters={filterableList.activeFilters}
        onFiltersChange={filterableList.setActiveFilters}
      />

      <ConfirmModal
        isOpen={!!taskToConfirm}
        onClose={() => setTaskToConfirm(null)}
        onConfirm={handleConfirmComplete}
        title="¡Genial!"
        message="¿Completaste esta tarea? ¡Eso es un gran paso!"
        confirmText="¡Sí, la hice!"
        cancelText="Todavía no"
        variant="success"
        loading={isConfirming}
      />
    </div>
  );
}
