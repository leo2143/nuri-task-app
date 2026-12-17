import { nenufar, flower } from "../../assets/svg-icons/index";
import { AdminCard, StatCard } from "../../components/ui";
import { useFetchData } from "../../hooks";
import type { IAdminDashboardStats } from "../../interfaces";
import { metricsService } from "../../services/metricsService";
import Loading from "../../components/Loading";
import StateMessage from "../../components/StateMessage";

/** Panel de administración con las estadísticas generales y accesos a usuarios y logros. */
export default function AdminDashboard() {
  const {
    data: stats,
    loading,
    errorMessage,
  } = useFetchData<IAdminDashboardStats>({
    fetchFn: metricsService.getAdminStats,
  });

  if (loading) {
    return <Loading />;
  }

  if (errorMessage) {
    return <StateMessage itemName="las estadísticas" variant="error" />;
  }
  return (
    <div className="flex flex-col gap-4 justify-center">
      <div className="flex gap-6">
        <AdminCard
          to="/admin/users"
          bgColor="bg-primary"
          textColor="text-neutral"
          padding="p-10"
          shadow="shadow-brand-glow-lift"
          icon={{
            src: flower,
            alt: "flor decorativa",
            className: "absolute left-[105px] -bottom-5 w-[40px]",
          }}
        >
          Gestionar Usuarios
        </AdminCard>

        <AdminCard
          to="/admin/achievements"
          bgColor="bg-secondary"
          textColor="text-neutral"
          padding="p-10"
          shadow="shadow-brand-glow-lift"
          icon={{
            src: flower,
            alt: "nenúfar decorativo",
            className: "absolute left-[105px] -bottom-5 w-[40px]",
          }}
        >
          Gestionar Logros
        </AdminCard>
      </div>

      <StatCard
        label="Usuarios utilizando la aplicación"
        value={stats?.totalUsers || 0}
        icon={{ src: nenufar, alt: "nenúfar decorativo" }}
      />

      <StatCard
        label="Usuarios Suscriptos"
        value={stats?.subscribedUsers || 0}
        icon={{ src: nenufar, alt: "nenúfar decorativo" }}
      />

      <StatCard
        label="Metas totales"
        value={stats?.totalGoals || 0}
        icon={{ src: nenufar, alt: "nenúfar decorativo" }}
      />

      <StatCard
        label="Plantillas de logros"
        value={stats?.totalAchievementTemplates || 0}
        icon={{ src: nenufar, alt: "nenúfar decorativo" }}
      />

      <StatCard
        label="Logros completados"
        value={stats?.totalAchievementsCompleted || 0}
        icon={{ src: nenufar, alt: "nenúfar decorativo" }}
      />
    </div>
  );
}
