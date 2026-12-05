import type { ICompletionEvents } from "../interfaces";

export type ToastKind = "achievement" | "goal" | "streak" | "task";

export interface ToastItem {
  id: string;
  kind: ToastKind;
  title: string;
  message: string;
  count?: number;
}

export interface ToastQueueState {
  visible: ToastItem | null;
  visibleLeaving: boolean;
  pending: ToastItem[];
  version: number;
  recentTask: { count: number; at: number } | null;
}

const MAX_PENDING_TOASTS = 3;
const TASK_MERGE_WINDOW_MS = 2000;

const TOAST_PRIORITY: Record<ToastKind, number> = {
  achievement: 4,
  goal: 3,
  streak: 2,
  task: 1,
};

const TASK_SINGLE_MESSAGES = [
  "¡Una menos! Lo estás haciendo bien",
  "¡Tachada! Un pasito más",
  "Hecho es mejor que perfecto",
  "Una menos en la lista, una más en tu historia",
];

const TASK_GROUP_MESSAGES = [
  "¡Qué ritmo! Lo estás haciendo increíble",
  "¡Nadás como nutria en el agua!",
  "Una tras otra, ¡imparable!",
  "Nuri no te puede seguir el ritmo",
  "¡Estás en modo productivo!",
];

const GOAL_MESSAGES = [
  "No dejaste nada atrás ¡Llegaste al final!✨",
  "¡Cruzaste el río entero!",
  "Lo soñaste, lo planeaste, lo lograste",
  "¡Meta cumplida! Nuri está de fiesta",
  "Llegaste a la orilla, ¡qué orgullo!",
  "Esto merece un chapuzón de festejo",
];

/** Elige un mensaje al azar de la lista. */
function pickMessage(messages: string[]): string {
  return messages[Math.floor(Math.random() * messages.length)];
}
const STREAK_MESSAGES = [
  "Día a día, brazada a brazada",
  "La constancia también es un logro",
  "A tu ritmo, pero sin soltar el remo",
  "Paso chiquito, racha grande",
  "No importa la velocidad, importa seguir nadando",
  "¡Nuri está chapoteando de alegría!",
  "Hoy también nadamos juntos",
];

/** Elige el mensaje de racha según los días, de forma determinista. */
function streakMessageFor(days: number): string {
  return STREAK_MESSAGES[Math.abs(days) % STREAK_MESSAGES.length];
}
export const initialToastQueueState: ToastQueueState = {
  visible: null,
  visibleLeaving: false,
  pending: [],
  version: 0,
  recentTask: null,
};

/** Convierte los eventos de completación en toasts (logros, meta, racha o tarea). */
export function eventsToToasts(
  events: ICompletionEvents,
  createId: () => string,
): ToastItem[] {
  const toasts: ToastItem[] = [];

  for (const achievement of events.achievementsUnlocked) {
    toasts.push({
      id: createId(),
      kind: "achievement",
      title: achievement.title,
      message: achievement.description,
    });
  }

  if (events.goalCompleted) {
    toasts.push({
      id: createId(),
      kind: "goal",
      title: events.goalCompleted.title,
      message: pickMessage(GOAL_MESSAGES),
    });
  }

  if (events.streak?.increased && events.achievementsUnlocked.length === 0) {
    const days = events.streak.current;
    toasts.push({
      id: createId(),
      kind: "streak",
      title: days === 1 ? "¡1 día seguido!" : `¡${days} días seguidos!`,
      message: streakMessageFor(days),
    });
  }

  if (events.taskCompleted && toasts.length === 0) {
    toasts.push({
      id: createId(),
      kind: "task",
      title: events.taskCompleted.title,
      message: pickMessage(TASK_SINGLE_MESSAGES),
      count: 1,
    });
  }

  return toasts;
}

/** Convierte un toast de tarea en uno agrupado de `count` tareas. */
function groupTask(target: ToastItem, count: number): ToastItem {
  return {
    ...target,
    count,
    title: `${count} tareas completadas`,
    message:
      (target.count ?? 1) > 1
        ? target.message
        : pickMessage(TASK_GROUP_MESSAGES),
  };
}

/** Suma una tarea más a un toast de tarea. */
function mergeTask(target: ToastItem): ToastItem {
  return groupTask(target, (target.count ?? 1) + 1);
}

/** Ordena los toasts por prioridad de tipo, conservando el orden de llegada entre iguales. */
function sortByPriority(items: ToastItem[]): ToastItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        TOAST_PRIORITY[b.item.kind] - TOAST_PRIORITY[a.item.kind] ||
        a.index - b.index,
    )
    .map(({ item }) => item);
}

/** Encola toasts nuevos: agrupa tareas, ordena por prioridad, muestra el primero si no hay uno visible y limita los pendientes. */
export function enqueueToasts(
  state: ToastQueueState,
  incoming: ToastItem[],
  now: number,
): ToastQueueState {
  if (incoming.length === 0) return state;

  let { visible, visibleLeaving, version, recentTask } = state;
  let pending = [...state.pending];

  for (const toast of incoming) {
    if (toast.kind === "task") {
      if (visible?.kind === "task" && !visibleLeaving) {
        visible = mergeTask(visible);
        version += 1;
        continue;
      }
      const queuedIndex = pending.findIndex((item) => item.kind === "task");
      if (queuedIndex !== -1) {
        pending[queuedIndex] = mergeTask(pending[queuedIndex]);
        continue;
      }
      if (recentTask && now - recentTask.at < TASK_MERGE_WINDOW_MS) {
        pending.push(groupTask(toast, recentTask.count + 1));
        recentTask = null;
        continue;
      }
    }
    pending.push(toast);
  }

  pending = sortByPriority(pending);

  if (!visible && pending.length > 0) {
    visible = pending[0];
    visibleLeaving = false;
    pending = pending.slice(1);
    version += 1;
  }

  return {
    visible,
    visibleLeaving,
    pending: pending.slice(0, MAX_PENDING_TOASTS),
    version,
    recentTask,
  };
}

/** Marca el toast visible como saliendo. */
export function markVisibleToastLeaving(
  state: ToastQueueState,
): ToastQueueState {
  if (!state.visible || state.visibleLeaving) return state;
  return { ...state, visibleLeaving: true };
}

/** Quita el toast visible y pasa al siguiente pendiente. */
export function dismissVisibleToast(
  state: ToastQueueState,
  now: number,
): ToastQueueState {
  if (!state.visible) return state;
  const [next, ...rest] = state.pending;
  return {
    visible: next ?? null,
    visibleLeaving: false,
    pending: rest,
    version: state.version + 1,
    recentTask:
      state.visible.kind === "task"
        ? { count: state.visible.count ?? 1, at: now }
        : state.recentTask,
  };
}
