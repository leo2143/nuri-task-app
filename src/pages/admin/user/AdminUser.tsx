import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Avatar, ButtonLink } from "../../../components/ui";
import { useFilterableList } from "../../../hooks";
import type { IUser, UserFilters, FilterConfig } from "../../../interfaces";
import { userService } from "../../../services/userService";
import FilterableList from "../../../components/FilterableList";

/** Listado paginado de usuarios para administración, con búsqueda y filtros por rol, suscripción y fecha de alta. */
export default function AdminUser() {
  const userFilterConfig: FilterConfig[] = useMemo(
    () => [
      { key: "isAdmin", label: "Administrador", type: "toggle" },
      { key: "isSubscribed", label: "Suscrito", type: "toggle" },
      { key: "createdFrom", label: "Creado desde", type: "date" },
      { key: "createdTo", label: "Creado hasta", type: "date" },
    ],
    []
  );

  const filterableList = useFilterableList<IUser, UserFilters>({
    fetchFn: userService.getAllUsers,
    buildFilters: (searchTerm, pagination, activeFilters) => ({
      search: searchTerm || undefined,
      isAdmin: activeFilters?.isAdmin as boolean | undefined,
      isSubscribed: activeFilters?.isSubscribed as boolean | undefined,
      createdFrom: activeFilters?.createdFrom as string | undefined,
      createdTo: activeFilters?.createdTo as string | undefined,
      limit: pagination?.limit,
      cursor: pagination?.cursor,
    }),
    pagination: { enabled: true, limit: 5 },
  });

  /** Fila de un usuario con su resumen y enlace al detalle. */
  const renderUserItem = (user: IUser) => (
    <div
      key={user._id}
      className="flex w-full gap-4 p-5 justify-between items-center rounded-lg bg-white shadow-brand-glow"
    >
      <div className="flex gap-5 items-center min-w-0 flex-1">
        <Avatar imageUrl={user?.profileImageUrl} name={user?.name} size="sm" />

        <div className="min-w-0">
          <p className="text-tertiary font-semibold text-base truncate">
            {user.name}
          </p>
          <p className="text-tertiary/70 text-sm truncate">{user.email}</p>
          <span className="text-tertiary/50 text-xs">
            {user.isAdmin ? "Admin" : "Usuario"} • Suscripto:{" "}
            {user.subscription?.isActive ? "Si" : "No"}
          </span>
        </div>
      </div>
      <Link
        to={`/admin/users/${user._id}`}
        className="text-primary font-bold hover:text-primary-light transition-colors"
      >
        Ver
      </Link>
    </div>
  );

  return (
    <div className="flex flex-col gap-8 justify-center">
      <div className="flex flex-col gap-8 justify-center">
        <h2 className="font-heading font-bold text-tertiary">
          Usuarios Registrados
        </h2>

        <ButtonLink
          to="/admin/users/new"
          variant="primary"
          fullWidth
          icon="add"
        >
          Crear Usuario
        </ButtonLink>
      </div>

      <FilterableList
        {...filterableList}
        onSearchChange={filterableList.setSearchTerm}
        searchPlaceholder="Buscar usuario"
        renderItem={renderUserItem}
        emptyStateName="Usuarios"
        filterConfig={userFilterConfig}
        activeFilters={filterableList.activeFilters}
        onFiltersChange={filterableList.setActiveFilters}
      />
    </div>
  );
}
