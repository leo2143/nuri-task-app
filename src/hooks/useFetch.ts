import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useHttpError } from "./useHttpError";
import type { ISuccessResponse } from "../interfaces";

// Hook para traer un recurso por ID
export interface UseFetchByIdOptions<T> {
  fetchFn: (id: string) => Promise<T | null>;
  id?: string;
  autoFetch?: boolean;
}

export interface UseFetchByIdResult<T> {
  data: T | null;
  loading: boolean;
  errorMessage: string;
  refetch: () => Promise<void>;
  clearError: () => void;
}

// Hook para traer listas con filtros
export interface UseFetchListOptions<T, F = void> {
  fetchFn: (filters?: F) => Promise<ISuccessResponse<T[]>>;
  filters?: F;
  autoFetch?: boolean;
  dependencies?: unknown[];
}

export interface UseFetchListResult<T> {
  response: ISuccessResponse<T[]> | null;
  loading: boolean;
  errorMessage: string;
  refetch: () => Promise<void>;
  clearError: () => void;
  isEmpty: boolean;
}

/** Trae un solo elemento por ID */
export function useFetchById<T>({
  fetchFn,
  id: providedId,
  autoFetch = true,
}: UseFetchByIdOptions<T>): UseFetchByIdResult<T> {
  const { id: urlId } = useParams<{ id: string }>();
  const id = providedId || urlId || "";

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const { errorMessage, handleError, clearError } = useHttpError();

  const fetchData = async () => {
    if (!id) {
      handleError(new Error("No encontramos lo que buscás"));
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      clearError();
      const result = await fetchFn(id);
      setData(result);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!autoFetch) return;

    let cancelled = false;

    const run = async () => {
      if (!id) {
        if (!cancelled) {
          handleError(new Error("No encontramos lo que buscás"));
          setLoading(false);
        }
        return;
      }

      try {
        if (!cancelled) {
          setLoading(true);
          clearError();
        }
        const result = await fetchFn(id);
        if (cancelled) return;
        setData(result);
      } catch (err) {
        if (cancelled) return;
        handleError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [id, autoFetch, fetchFn, handleError, clearError]);

  return {
    data,
    loading,
    errorMessage,
    refetch: fetchData,
    clearError,
  };
}

/** Trae una lista de elementos */
export function useFetchList<T, F = void>({
  fetchFn,
  filters,
  autoFetch = true,
  dependencies = [],
}: UseFetchListOptions<T, F>): UseFetchListResult<T> {
  const [response, setResponse] = useState<ISuccessResponse<T[]> | null>(null);
  const [loading, setLoading] = useState(true);
  const { errorMessage, handleError, clearError } = useHttpError();

  const fetchData = async () => {
    try {
      setLoading(true);
      clearError();
      const result = await fetchFn(filters);
      setResponse(result);
    } catch (err) {
      handleError(err);
      setResponse(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!autoFetch) return;

    let cancelled = false;

    const run = async () => {
      try {
        if (!cancelled) {
          setLoading(true);
          clearError();
        }
        const result = await fetchFn(filters);
        if (cancelled) return;
        setResponse(result);
      } catch (err) {
        if (cancelled) return;
        handleError(err);
        setResponse(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- filters via `dependencies`
  }, [autoFetch, fetchFn, handleError, clearError, ...dependencies]);

  return {
    response,
    loading,
    errorMessage,
    refetch: fetchData,
    clearError,
    isEmpty: (response?.data?.length ?? 0) === 0 && !loading,
  };
}

// Hook para traer un solo objeto de datos
export interface UseFetchDataOptions<T> {
  fetchFn: () => Promise<T>;
  autoFetch?: boolean;
  dependencies?: unknown[];
}

export interface UseFetchDataResult<T> {
  data: T | null;
  loading: boolean;
  errorMessage: string;
  refetch: () => Promise<void>;
  clearError: () => void;
}

/** Hook que trae un recurso único sin parámetros; `refetch` actualiza en segundo plano sin vaciar los datos actuales. */
export function useFetchData<T>({
  fetchFn,
  autoFetch = true,
  dependencies = [],
}: UseFetchDataOptions<T>): UseFetchDataResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const { errorMessage, handleError, clearError } = useHttpError();

  // Refresca en segundo plano: los datos actuales siguen en pantalla hasta que llegan los nuevos
  const fetchData = async () => {
    try {
      clearError();
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      handleError(err);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!autoFetch) return;

    let cancelled = false;

    const run = async () => {
      try {
        if (!cancelled) {
          setLoading(true);
          clearError();
        }
        const result = await fetchFn();
        if (cancelled) return;
        setData(result);
      } catch (err) {
        if (cancelled) return;
        handleError(err);
        setData(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `dependencies` is the public refetch key
  }, [autoFetch, fetchFn, handleError, clearError, ...dependencies]);

  return {
    data,
    loading,
    errorMessage,
    refetch: fetchData,
    clearError,
  };
}
