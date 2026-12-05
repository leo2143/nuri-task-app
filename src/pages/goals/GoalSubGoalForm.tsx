import { useParams } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import type { FormEvent } from "react";
import { Select, Button, ConfirmModal, GoalCard } from "../../components/ui";
import type { IGoal, IGoalCatalog, IAddSubGoal } from "../../interfaces";
import { useAppNavigate, useHttpError, useUnsavedChanges } from "../../hooks";
import { isConflictError } from "../../hooks/useHttpError";
import { goalService } from "../../services/goalService";
import { arrowsUpDown } from "../../assets/svg-icons";

/** Formulario para asociar una meta existente como submeta de otra. */
export default function GoalSubGoalForm() {
  const navigate = useAppNavigate();
  const { id } = useParams<{ id: string }>();
  const { handleError, clearError } = useHttpError();
  const [loading, setLoading] = useState(false);
  const [goalCatalogs, setGoalCatalogs] = useState<IGoalCatalog[]>([]);
  // Evita mostrar el estado vacío antes de que termine la primera consulta
  const [catalogFetched, setCatalogFetched] = useState(false);

  // Estados para modales
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isConflictModal, setIsConflictModal] = useState(false);

  const pageTitle = "Agregar SubMeta";

  const [goalId, setGoalId] = useState("");
  const [parentGoal, setParentGoal] = useState<IGoal | null>(null);

  // Valores iniciales para detectar cambios
  const initialValues = useMemo(() => ({
    goalId: "",
  }), []);

  // Valores actuales del formulario
  const currentValues = useMemo(() => ({
    goalId,
  }), [goalId]);

  // Hook para detectar cambios sin guardar
  const {
    isBlocked,
    handleConfirmNavigation,
    handleCancelNavigation,
    markAsSaved,
  } = useUnsavedChanges({
    initialValues,
    currentValues,
  });

  useEffect(() => {
    let cancelled = false;
    /** Trae la meta padre y el catálogo de metas que se pueden asociar. */
    const fetchData = async () => {
      try {
        setLoading(true);
        clearError();

        const [parentGoalData, catalogData] = await Promise.all([
          id ? goalService.getGoalById(id) : Promise.resolve(null),
          goalService.getCatalogGoals({ excludeRelatedTo: id }),
        ]);

        if (cancelled) return;
        if (parentGoalData) {
          setParentGoal(parentGoalData);
        }

        setGoalCatalogs(catalogData);
        setCatalogFetched(true);
      } catch (err) {
        if (cancelled) return;
        console.error("Error fetching data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // La meta completada se puede asociar: se muestra con su etiqueta en la lista
  const goalOptions = useMemo(
    () =>
      goalCatalogs.map((catalogGoal) => ({
        id: catalogGoal.id,
        title: catalogGoal.title,
        badge: catalogGoal.status === "completed" ? "Completada" : undefined,
      })),
    [goalCatalogs],
  );

  // Handlers para modales
  const handleSuccessModalClose = () => {
    setIsSuccessModalOpen(false);
    navigate(`/goals/${id}`);
  };

  const handleErrorModalClose = () => {
    setIsErrorModalOpen(false);
    setIsConflictModal(false);
  };

  /** Asocia la meta elegida como submeta; ante un conflicto muestra el motivo del servidor. */
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!goalId) {
      setModalMessage("Seleccioná una meta para asociar");
      setIsErrorModalOpen(true);
      return;
    }

    try {
      setLoading(true);

      // Crear el body con el id de la submeta
      const body: IAddSubGoal = {
        subgoalId: goalId!,
      };

      await goalService.addSubgoal(id!, body);

      markAsSaved();
      setModalMessage("¡Metas asociadas exitosamente!");
      setIsSuccessModalOpen(true);
    } catch (err) {
      const serverMessage = handleError(err);
      // 409: la meta ya está completada o una ya forma parte de la otra. Mostramos el motivo del servidor.
      const isConflict = isConflictError(err);
      setIsConflictModal(isConflict);
      setModalMessage(
        isConflict
          ? serverMessage
          : "No pudimos asociar las metas, ¿podés intentar de nuevo?",
      );
      setIsErrorModalOpen(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h2 className="font-heading font-bold text-tertiary mb-2">
          {pageTitle}
        </h2>

        {parentGoal && (
          <GoalCard
            id={parentGoal._id}
            title={parentGoal.title}
            status={parentGoal.status}
          />
        )}
      </div>

      <div className="flex justify-center py-5">
        <img src={arrowsUpDown} alt="flechas arriba abajo" className="w-10 h-10" />
      </div>

      <form onSubmit={handleSubmit} noValidate method="post">
        {catalogFetched && goalOptions.length === 0 && (
          <p className="text-center font-body text-base text-tertiary">
            Todavía no hay otras metas para asociar.
          </p>
        )}
        {goalOptions.length > 0 && (
          <>
            <div>
              <Select
                id="goalId"
                name="goalId"
                label="Elegí la meta que querés asociar"
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
                options={goalOptions}
                placeholder="Sin meta asociada"
                disabled={loading}
              />
            </div>

            <Button
              className="mt-8"
              fullWidth
              variant="primary"
              type="submit"
              ariaLabel="Asociar"
            >
              Asociar
            </Button>
          </>
        )}
      </form>

      {/* Modal de confirmación de navegación (cambios sin guardar) */}
      <ConfirmModal
        isOpen={isBlocked}
        onClose={handleCancelNavigation}
        onConfirm={handleConfirmNavigation}
        title="Tenés cambios sin guardar"
        message="Si salís ahora, vas a perder lo que escribiste. ¿Querés salir igual?"
        confirmText="Salir"
        cancelText="Quedarme"
        variant="warning"
        loading={false}
      />

      {/* Modal de éxito */}
      <ConfirmModal
        isOpen={isSuccessModalOpen}
        onClose={handleSuccessModalClose}
        onConfirm={handleSuccessModalClose}
        title="¡Éxito!"
        message={modalMessage}
        confirmText="Aceptar"
        cancelText=""
        variant="success"
        loading={false}
      />

      {/* Modal de error */}
      <ConfirmModal
        isOpen={isErrorModalOpen}
        onClose={handleErrorModalClose}
        onConfirm={handleErrorModalClose}
        title="¡Ups!"
        message={modalMessage}
        confirmText={isConflictModal ? "Entendido" : "Aceptar"}
        cancelText=""
        variant="danger"
        loading={false}
      />
    </section>
  );
}
