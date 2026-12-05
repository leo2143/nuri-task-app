import { useState } from "react";
import { Link } from "react-router-dom";
import { Avatar, ConfirmModal, InfoCard } from "../../../components/ui";
import { useFetchById, useFormatDate, useAppNavigate } from "../../../hooks";
import type { IAchievement } from "../../../interfaces";
import { achievementService } from "../../../services/achievementService";
import Loading from "../../../components/Loading";
import StateMessage from "../../../components/StateMessage";
import { deleteBrand, editBrand } from "../../../assets/svg-icons";

/** Detalle de un logro para administración, con acciones de edición y eliminación. */
export default function AdminAchievementDetail() {
  const navigate = useAppNavigate();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    data: achievement,
    loading,
    errorMessage,
  } = useFetchById<IAchievement>({
    fetchFn: achievementService.getAchievementById,
  });

  const createdDate = useFormatDate(achievement?.createdAt);
  const updatedDate = useFormatDate(achievement?.updatedAt);

  /** Elimina el logro y vuelve al listado. */
  const handleDeleteAchievement = async () => {
    if (!achievement?._id) {
      return;
    }

    setIsDeleting(true);

    try {
      await achievementService.deleteAchievement(achievement._id);

      // Redirigir a la lista después de eliminar
      navigate("/admin/achievements", {
        replace: true,
        state: { message: "Logro eliminado exitosamente" },
      });
    } catch (err) {
      console.error("Error al eliminar logro:", err);
      alert("No pudimos eliminar el logro, intentá de nuevo.");
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };
  if (loading) {
    return <Loading />;
  }
  if (errorMessage) {
    return <StateMessage itemName="logro" variant="notFound" />;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="min-w-0">Datos del logro</h2>
        <div className="flex gap-2 shrink-0">
          <Link
            to={`/admin/achievements/${achievement?._id}/edit`}
            className="inline-flex hover:opacity-80 transition-opacity"
            aria-label="Editar logro"
          >
            <img src={editBrand} alt="" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex hover:opacity-80 transition-opacity"
            aria-label="Eliminar logro"
          >
            <img src={deleteBrand} alt="" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-5">
        <Avatar
          imageUrl={achievement?.imageUrl || ""}
          name={achievement?.title || "Logro"}
          size="lg"
        />

        <InfoCard
          items={[
            { label: "Título", value: achievement?.title },
            { label: "Descripción", value: achievement?.description },
            { label: "Tipo", value: achievement?.type },
            {
              label: "Meta/Objetivo",
              value: achievement?.targetCount.toString(),
            },
            {
              label: "Estado",
              value: achievement?.isActive ? "Activo" : "Inactivo",
            },
          ]}
        />

        <InfoCard
          items={[
            {
              label: "Fecha de creación",
              value: createdDate.formatted || "N/A",
            },
            {
              label: "Última actualización",
              value: updatedDate.formatted || "N/A",
            },
          ]}
        />
      </div>

      {/* Modal de confirmación */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteAchievement}
        title="Cuidado"
        message="¿Querés eliminar este logro? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="warning"
        loading={isDeleting}
      />
    </div>
  );
}
