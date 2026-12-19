import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { nuriCorazonAnimado } from "../assets/ilustrations";
import StateMessage from "../components/StateMessage";
import {
  GoalCard,
  TaskCard,
  ButtonLink,
  Spinner,
  ConfirmModal,
} from "../components/ui";
import TabGroup from "../components/ui/TabGroup";
import { goalService } from "../services/goalService";
import { todoservice } from "../services/todoService";
import { useAuth, useNotifications, useToastActions } from "../hooks";
import { getGreetingName } from "../utils/userName";
import type { IGoal, ITodo } from "../interfaces";

/** Pantalla de inicio con saludo, aviso para activar notificaciones push y pestañas de metas y tareas recientes. */
export default function Home() {
  const { user } = useAuth();
  const { notifyCompletion } = useToastActions();
  const { isSupported, permission, isSubscribed, subscribe } =
    useNotifications();
  const [pushBannerDismissed, setPushBannerDismissed] = useState(
    () => sessionStorage.getItem("nuri_push_banner_dismissed") === "true",
  );
  const [activeTab, setActiveTab] = useState("goals");

  const showPushBanner =
    isSupported &&
    !isSubscribed &&
    permission !== "denied" &&
    !pushBannerDismissed;

  /** Oculta el aviso de notificaciones push durante la sesión. */
  const handleDismissPushBanner = () => {
    setPushBannerDismissed(true);
    sessionStorage.setItem("nuri_push_banner_dismissed", "true");
  };

  /** Suscribe al usuario a las notificaciones push y oculta el aviso. */
  const handleEnablePush = async () => {
    await subscribe();
    setPushBannerDismissed(true);
    sessionStorage.setItem("nuri_push_banner_dismissed", "true");
  };

  // Estado para metas
  const [goals, setGoals] = useState<IGoal[]>([]);
  const [loadingGoals, setLoadingGoals] = useState(false);

  // Estado para tareas recientes
  const [recentTasks, setRecentTasks] = useState<ITodo[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [localTaskStates, setLocalTaskStates] = useState<
    Record<string, boolean>
  >({});
  const [lockedTasks, setLockedTasks] = useState<Record<string, boolean>>({});
  const [taskToConfirm, setTaskToConfirm] = useState<ITodo | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  // Fetch metas (max 5)
  useEffect(() => {
    if (activeTab !== "goals") return;

    let cancelled = false;
    const fetchGoals = async () => {
      setLoadingGoals(true);
      try {
        const response = await goalService.getAllGoals({
          limit: 5,
          sortOrder: "desc",
        });
        if (cancelled) return;
        setGoals(response.data || []);
      } catch {
        if (cancelled) return;
        setGoals([]);
      } finally {
        if (!cancelled) setLoadingGoals(false);
      }
    };
    void fetchGoals();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  // Fetch tareas recientes (ultimos 30 dias)
  useEffect(() => {
    if (activeTab !== "tasks") return;

    let cancelled = false;
    const fetchTasks = async () => {
      setLoadingTasks(true);
      try {
        const response = await todoservice.gettodos({
          limit: 10,
          sortOrder: "desc",
        });
        if (cancelled) return;
        setRecentTasks(response.data || []);
        setLocalTaskStates({});
      } catch {
        if (cancelled) return;
        setRecentTasks([]);
      } finally {
        if (!cancelled) setLoadingTasks(false);
      }
    };
    void fetchTasks();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  // Filtrar tareas de los ultimos 30 dias
  const filteredRecentTasks = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return recentTasks.filter((task) => {
      const createdAt = task.createdAt ? new Date(task.createdAt) : null;
      return createdAt && createdAt >= thirtyDaysAgo;
    });
  }, [recentTasks]);

  const handleToggleComplete = useCallback(
    (taskId: string, currentCompleted: boolean) => {
      if (!currentCompleted) {
        const task = recentTasks.find((t) => t._id === taskId);
        if (task) setTaskToConfirm(task);
      }
    },
    [recentTasks],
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
    } catch {
      console.error("Error al completar tarea");
    } finally {
      setIsConfirming(false);
      setTaskToConfirm(null);
    }
  }, [taskToConfirm, notifyCompletion]);

  /** Estado de completado de la tarea, priorizando el cambio local. */
  const getTaskCompleted = (task: ITodo): boolean =>
    localTaskStates[task._id!] ?? task.completed;

  /** Indica si la tarea está bloqueada, priorizando el cambio local. */
  const getTaskLocked = (task: ITodo): boolean =>
    lockedTasks[task._id!] ?? task.isLocked ?? false;

  return (
    <section className="max-w-4xl mx-auto flex flex-col gap-8">
      <div className="home-trama-bg w-full  border rounded-lg bg-white overflow-hidden shadow-brand-glow relative">
        <div className="flex justify-center gap-4 relative z-10">
          <div className="flex flex-col justify-center">
            <h2 className="font-bold text-2xl font-body text-tertiary leading-tight pl-5">
              {getGreetingName(user?.name)},
            </h2>
            <h2 className="font-bold text-2xl font-body text-tertiary leading-tight pl-5">
              ¡Vos Podés!
            </h2>
          </div>
          <img
            className="relative top-3 right-3 h-36 w-auto"
            src={nuriCorazonAnimado}
            alt="nuri con corazon en la mano"
          />
        </div>
        <div
          className="absolute bottom-0 left-0 w-full max-h-[50px] home-trama-bg"
          aria-hidden="true"
        />
      </div>

      {showPushBanner && (
        <div className="flex items-start gap-3 rounded-xl border border-brand/30 bg-brand/10 p-4">
          <span className="mt-0.5 text-xl" aria-hidden="true">
            🔔
          </span>
          <div className="flex-1">
            <p className="font-body text-sm font-semibold text-tertiary">
              ¡Activá las notificaciones!
            </p>
            <p className="font-body text-xs text-gray-700 mt-0.5">
              Recibí alertas cuando completes tareas, metas y desbloquees
              logros.
            </p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleEnablePush}
                className="rounded-lg bg-primary px-4 py-1.5 font-body text-xs font-semibold text-white transition-colors hover:bg-primary-dark"
              >
                Activar
              </button>
              <button
                onClick={handleDismissPushBanner}
                className="rounded-lg px-4 py-1.5 font-body text-xs text-gray-500 transition-colors hover:text-gray-700"
              >
                Ahora no
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-5">
        <TabGroup
          tabs={[
            { id: "goals", label: "Metas" },
            { id: "tasks", label: "Tareas" },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {activeTab === "goals" && (
          <div className="flex flex-col gap-4">
            {loadingGoals ? (
              <div className="flex justify-center py-8">
                <Spinner size="lg" />
              </div>
            ) : goals.length > 0 ? (
              goals.map((goal) => (
                <GoalCard
                  key={goal._id}
                  id={goal._id}
                  title={goal.title}
                  description={goal.description}
                  status={goal.status}
                  progress={goal.progress}
                />
              ))
            ) : (
              <StateMessage itemName="metas" variant="notFoundList" />
            )}
            <ButtonLink to="/goals" variant="primary" fullWidth>
              Ver todas las metas
            </ButtonLink>
          </div>
        )}

        {activeTab === "tasks" && (
          <div className="flex flex-col gap-6">
            <div className="flex gap-6 items-stretch justify-center">
              <Link
                to="/tasks"
                className="flex-1 py-20 rounded-lg bg-primary text-white font-heading font-bold text-center"
              >
                Lista de Tareas
              </Link>
              <Link
                to="/tasks?completed=true"
                className="flex-1 py-20 rounded-lg bg-secondary text-white font-heading font-bold text-center"
              >
                Tareas Completadas
              </Link>
            </div>

            <h3 className="font-heading font-bold text-tertiary">
              Agregadas Recientemente
            </h3>

            {loadingTasks ? (
              <div className="flex justify-center py-8">
                <Spinner size="lg" />
              </div>
            ) : filteredRecentTasks.length > 0 ? (
              <div className="flex flex-col gap-4">
                {filteredRecentTasks.map((task) => (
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
                    onToggleComplete={handleToggleComplete}
                    onDeleted={(taskId) =>
                      setRecentTasks((prev) =>
                        prev.filter((item) => item._id !== taskId),
                      )
                    }
                  />
                ))}
              </div>
            ) : (
              <StateMessage itemName="tareas" variant="notFoundList" />
            )}
          </div>
        )}
      </div>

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
    </section>
  );
}
