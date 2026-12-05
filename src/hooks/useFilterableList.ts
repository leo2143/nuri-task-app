import { useState, useEffect, useCallback, useRef } from "react";
import type { ISuccessResponse, FilterValues } from "../interfaces";
import { useFetchList } from "./useFetch";

export interface PaginationOptions {
  enabled: boolean;
  limit: number;
}

export interface UseFilterableListOptions<T, F> {
  fetchFn: (filters?: F) => Promise<ISuccessResponse<T[]>>;
  buildFilters: (
    searchTerm: string,
    pagination?: { limit: number; cursor?: string },
    activeFilters?: FilterValues
  ) => F | undefined;
  debounceMs?: number;
  pagination?: PaginationOptions;
  extraDependencies?: unknown[];
  initialFilters?: FilterValues;
}

export interface UseFilterableListResult<T> {
  data: T[];
  loading: boolean;
  errorMessage: string;
  isEmpty: boolean;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  isFirstLoad: boolean;
  activeFilters: FilterValues;
  setActiveFilters: (values: FilterValues) => void;
  // Pagination
  loadMore: () => Promise<void>;
  loadingMore: boolean;
  hasMore: boolean;
}

/** Hook que gestiona un listado con búsqueda con debounce, filtros activos y paginación por cursor. */
export function useFilterableList<T, F>({
  fetchFn,
  buildFilters,
  debounceMs = 500,
  pagination,
  extraDependencies = [],
  initialFilters = {},
}: UseFilterableListOptions<T, F>): UseFilterableListResult<T> {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [activeFilters, setActiveFilters] = useState<FilterValues>(initialFilters);

  // Pagination state
  const [accumulatedData, setAccumulatedData] = useState<T[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const isLoadingMoreRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchTerm, debounceMs]);

  const filters = pagination?.enabled
    ? buildFilters(debouncedSearch, { limit: pagination.limit }, activeFilters)
    : buildFilters(debouncedSearch, undefined, activeFilters);

  const { response, loading, errorMessage } = useFetchList<T, F>({
    fetchFn,
    filters,
    dependencies: [debouncedSearch, activeFilters, ...extraDependencies],
  });

  // Sincroniza datos cuando llega la respuesta (carga inicial o cambio de búsqueda)
  useEffect(() => {
    if (isLoadingMoreRef.current) return;

    if (response?.data) {
      setAccumulatedData(response.data);

      if (pagination?.enabled) {
        setNextCursor(response.meta?.nextCursor || null);
        setHasMore(response.meta?.hasMore || false);
      }
    } else if (!loading) {
      setAccumulatedData([]);
      setNextCursor(null);
      setHasMore(false);
    }
  }, [response, pagination?.enabled, loading]);

  useEffect(() => {
    if (!loading && isFirstLoad) {
      setIsFirstLoad(false);
    }
  }, [loading, isFirstLoad]);

  /** Pide la página siguiente con el cursor actual y la agrega a los datos acumulados. */
  const loadMore = useCallback(async () => {
    if (!pagination?.enabled || !nextCursor || loadingMore) return;

    try {
      
      isLoadingMoreRef.current = true;
      setLoadingMore(true);

      const moreFilters = buildFilters(
        debouncedSearch,
        { limit: pagination.limit, cursor: nextCursor },
        activeFilters
      );
      const newResponse = await fetchFn(moreFilters);

      if (newResponse?.data) {
        // agregar nuevos datos a los existentes
        setAccumulatedData((prev) => [...prev, ...newResponse.data!]);
        setNextCursor(newResponse.meta?.nextCursor || null);
        setHasMore(newResponse.meta?.hasMore || false);
      }
    } catch (err) {
      console.error("Error al cargar más datos:", err);
    } finally {
      setLoadingMore(false);
      
      isLoadingMoreRef.current = false;
    }
  }, [pagination, nextCursor, loadingMore, debouncedSearch, activeFilters, buildFilters, fetchFn]);

  const data = pagination?.enabled ? accumulatedData : (response?.data || []);

  return {
    data,
    loading,
    errorMessage,
    isEmpty: data.length === 0 && !loading,
    searchTerm,
    setSearchTerm,
    isFirstLoad,
    activeFilters,
    setActiveFilters,
    loadMore,
    loadingMore,
    hasMore,
  };
}
