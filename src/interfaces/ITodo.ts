import type { GoalStatus } from "./IGoal";

/**
 * Niveles de prioridad para las tareas
 */
export type TodoPriority = "low" | "medium" | "high";

/**
 * Interface para el modelo de Todo
 */
export interface ITodo {
  _id?: string;
  title: string;
  description?: string;
  completed: boolean;
  isLocked?: boolean;
  /** Hora del servidor en que se completó; null en tareas pendientes o legacy */
  completedAt?: string | null;
  userId: string;
  GoalId?: string | null;
  goalTitle?: string | null;
  /** Estado de la meta asociada; si está completada la tarea es de solo lectura */
  goalStatus?: GoalStatus | null;
  priority: TodoPriority;
  dueDate?: Date | string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  __v?: number;
}

/**
 * Interface para crear una nueva tarea
 * NOTA: userId se obtiene automáticamente del token JWT
 */
export interface ICreateTodo {
  title: string;
  description?: string;
  GoalId?: string;
  priority?: TodoPriority;
  dueDate?: Date | string | null;
}

/**
 * Interface para actualizar una tarea
 * NOTA: completar solo se hace con updateTodoState (PATCH /api/todos/:id/state)
 */
export interface IUpdateTodo {
  title?: string;
  description?: string;
  GoalId?: string | null;
  priority?: TodoPriority;
  dueDate?: Date | string | null;
}
/**
 * Interface para actualizar estado de una tarea
 */
export interface IUpdateTodoState {
  completed?: boolean;
}

/**
 * Interface para filtros de búsqueda de tareas
 */
export interface ITodoFilters {
  search?: string;
  completed?: boolean;
  priority?: TodoPriority;
  dueDateFrom?: string;
  dueDateTo?: string;
  sortBy?: "createdAt" | "dueDate" | "priority";
  sortOrder?: "asc" | "desc";
  limit?: number;
  cursor?: string;
}
