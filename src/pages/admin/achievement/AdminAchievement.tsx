import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Avatar, ButtonLink } from "../../../components/ui";
import { useFilterableList } from "../../../hooks";
import type { IAchievement, AchievementFilters, FilterConfig } from "../../../interfaces";
import { achievementService } from "../../../services/achievementService";
import FilterableList from "../../../components/FilterableList";

/** Listado paginado de logros para administración, con búsqueda y filtros por tipo y estado. */
export default function AdminAchievement() {
  const achievementFilterConfig: FilterConfig[] = useMemo(
    () => [
      {
        key: "type",
        label: "Tipo",
        type: "chips",
        options: [
          { value: "task", label: "Tarea" },
          { value: "goal", label: "Meta" },
          { value: "metric", label: "Métrica" },
          { value: "streak", label: "Racha" },
        ],
      },
      { key: "isActive", label: "Activo", type: "toggle" },
    ],
    []
  );

  const filterableList = useFilterableList<IAchievement, AchievementFilters>({
    fetchFn: achievementService.getAllAchievements,
    buildFilters: (searchTerm, pagination, activeFilters) => ({
      search: searchTerm || undefined,
      type: activeFilters?.type as AchievementFilters["type"],
      isActive: activeFilters?.isActive as boolean | undefined,
      sortBy: "title",
      sortOrder: "asc",
      limit: pagination?.limit,
      cursor: pagination?.cursor,
    }),
    pagination: { enabled: true, limit: 5 },
  });

  /** Fila de un logro con su resumen y enlace al detalle. */
  const renderAchievementItem = (achievement: IAchievement) => (
    <div
      key={achievement._id}
      className="flex w-full gap-4 p-5 justify-between items-center rounded-lg bg-white shadow-brand-glow"
    >
      <div className="flex gap-4 items-center min-w-0 flex-1">
        <Avatar
          imageUrl={achievement.imageUrl}
          name={achievement.title}
          size="sm"
        />

        <div className="min-w-0">
          <p className="text-tertiary font-semibold text-base truncate">
            {achievement.title}
          </p>
          <p className="text-tertiary/70 text-sm line-clamp-1">
            {achievement.description}
          </p>
          <span className="text-tertiary/50 text-xs">
            Tipo: {achievement.type} • Meta: {achievement.targetCount} •{" "}
            {achievement.isActive ? "Activo" : "Inactivo"}
          </span>
        </div>
      </div>
      <Link
        to={`/admin/achievements/${achievement._id}`}
        className="text-primary font-bold hover:text-primary-light transition-colors"
      >
        Ver
      </Link>
    </div>
  );

  return (
    <div className="flex flex-col gap-8 justify-center">
      <div className="flex flex-col gap-6 justify-center">
        <h2 className="font-heading font-bold text-tertiary">
          Logros del Sistema
        </h2>

        <ButtonLink
          to="/admin/achievements/new"
          variant="primary"
          fullWidth
          icon="add"
        >
          Crear Logro
        </ButtonLink>
      </div>

      <FilterableList
        {...filterableList}
        onSearchChange={filterableList.setSearchTerm}
        searchPlaceholder="Buscar logros"
        renderItem={renderAchievementItem}
        emptyStateName="Logros"
        filterConfig={achievementFilterConfig}
        activeFilters={filterableList.activeFilters}
        onFiltersChange={filterableList.setActiveFilters}
      />
    </div>
  );
}
