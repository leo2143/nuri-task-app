import { useState } from "react";
import { Button, ButtonLink, ConfirmModal, InfoCard, Input, ToggleSwitch } from "../../components/ui";
import { ImageUploadSlot } from "../../components/ImageUploadSlot";
import { useAppNavigate, useAuthActions, useFetchData, useFormatDate, useCloudinaryUpload, getImageErrorMessage, useNotifications } from "../../hooks";
import { userService } from "../../services/userService";
import { subscriptionService } from "../../services/subscriptionService";
import type { IUserProfile } from "../../interfaces";
import Loading from "../../components/Loading";
import StateMessage from "../../components/StateMessage";
import { validatePassword, validateConfirmPassword } from "../../utils/validations";

/** Perfil del usuario con su imagen, suscripción, notificaciones push y cierre de sesión. */
export default function UserProfile() {
  const navigate = useAppNavigate();
  const { logout, refreshSubscription } = useAuthActions();
  const { upload, isUploading } = useCloudinaryUpload();
  const { isSupported, permission, isSubscribed, isLoading: pushLoading, subscribe, unsubscribe } = useNotifications();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [imageError, setImageError] = useState("");

  const { data: user, loading, errorMessage, refetch } = useFetchData<IUserProfile>({
    fetchFn: userService.getProfile,
  });

  const subscriptionStartDate = useFormatDate(user?.subscription?.startDate, { style: "numeric" });
  const subscriptionEndDate = useFormatDate(user?.subscription?.endDate, { style: "numeric" });

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  /** Cancela la suscripción y actualiza el perfil. */
  const handleCancelSubscription = async () => {
    try {
      setIsCancelling(true);
      await subscriptionService.cancel();
      await refreshSubscription();
      await refetch();
    } catch (error) {
      console.error("Error al cancelar suscripcion:", error);
    } finally {
      setIsCancelling(false);
    }
  };

  /** Sube la imagen a Cloudinary y la guarda como imagen de perfil. */
  const handleImageUpload = async (file: File) => {
    setImageError("");
    try {
      setIsUpdating(true);
      const result = await upload(file);
      await userService.updateProfileImage(result.secure_url);
      await refetch();
    } catch (error) {
      console.error("Error uploading profile image:", error);
      setImageError(getImageErrorMessage(error));
    } finally {
      setIsUpdating(false);
    }
  };

  /** Elimina la imagen de perfil. */
  const handleImageRemove = async () => {
    try {
      setIsUpdating(true);
      await userService.deleteProfileImage();
      await refetch();
    } catch (error) {
      console.error("Error removing profile image:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (errorMessage) {
    return <StateMessage itemName="tu perfil" variant="error" />;
  }

  if (!user) {
    return null;
  }

  const hasActiveSubscription = Boolean(user.subscription?.isActive);
  const isSubscriptionCancelled = Boolean(user.subscription?.cancelledAt);
  const showPremiumUpsell = !user.isAdmin && !hasActiveSubscription;

  return (
    <section className="flex flex-col gap-5">
      <ConfirmModal
        isOpen={!!imageError}
        onClose={() => setImageError("")}
        onConfirm={() => setImageError("")}
        title="¡Ups!"
        message={imageError}
        confirmText="Cerrar"
        variant="danger"
      />

      <div className="flex flex-col gap-8">
        <div className="flex gap-5 items-center justify-between">
          <h2 className="font-heading">Tus Datos</h2>
        </div>

        <div className="flex flex-col items-center gap-5">
          <ImageUploadSlot
            imageUrl={user.profileImageUrl ?? undefined}
            imageAlt={`Foto de perfil de ${user.name}`}
            onImageSelect={handleImageUpload}
            onImageEdit={handleImageUpload}
            onImageRemove={handleImageRemove}
            isUploading={isUploading || isUpdating}
            variant="avatar"
            className="w-24 h-24 rounded-full"
          />

          <InfoCard
            items={[
              { label: "Nombre", value: user.name },
              { label: "Correo electrónico", value: user.email },
            ]}
          />

          {isSupported ? (
            <article className="w-full bg-white rounded-lg p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading font-bold text-tertiary text-sm">
                    Notificaciones
                  </h3>
                  <p className="font-body text-xs text-gray-500 mt-1">
                    {permission === "denied"
                      ? "Bloqueadas en el navegador. Habilitá las notificaciones desde la configuración del sitio."
                      : isSubscribed
                        ? "Recibirás alertas al completar tareas, metas y logros."
                        : "Activá para recibir alertas de tareas, metas y logros."}
                  </p>
                </div>
                <ToggleSwitch
                  checked={isSubscribed}
                  onChange={isSubscribed ? unsubscribe : subscribe}
                  disabled={pushLoading || permission === "denied"}
                  ariaLabel="Activar notificaciones push"
                />
              </div>
            </article>
          ) : null}

          {hasActiveSubscription ? (
            <>
              <InfoCard
                items={[
                  {
                    label: "Estado de suscripción",
                    value: isSubscriptionCancelled ? "Cancelada" : "Activa",
                  },
                  {
                    label: "Fecha de inicio",
                    value: subscriptionStartDate.formatted || "—",
                  },
                  isSubscriptionCancelled
                    ? {
                        label: "Premium hasta",
                        value: subscriptionEndDate.formatted || "—",
                      }
                    : {
                        label: "Renovación",
                        value: "Automática mensual",
                      },
                ]}
              />
              {!isSubscriptionCancelled && (
                <Button
                  type="button"
                  variant="secondary"
                  fullWidth
                  onClick={handleCancelSubscription}
                  disabled={isCancelling}
                >
                  {isCancelling ? "Cancelando..." : "Cancelar suscripción"}
                </Button>
              )}
            </>
          ) : showPremiumUpsell ? (
            <article className="w-full bg-brand/15 rounded-xl p-6 text-center">
              <h3 className="text-lg font-heading font-semibold text-tertiary mb-2">
                ¡Desbloqueá todo el potencial!
              </h3>
              <p className="text-gray-700 text-sm mb-4">
                Suscribite para acceder a funciones premium y llevar tu
                productividad al siguiente nivel.
              </p>
              <ButtonLink to="/subscription" variant="primary">
                Suscribirme ahora
              </ButtonLink>
            </article>
          ) : null}

          {user.googleId && !user.hasPassword && (
            <SetPasswordSection onSuccess={refetch} />
          )}

          <div className="w-full max-w-md">
            <Button
              type="button"
              variant="outline"
              fullWidth
              className="font-black"
              onClick={handleLogout}
            >
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Formulario para agregar una contraseña a una cuenta que no tiene una. */
function SetPasswordSection({ onSuccess }: { onSuccess: () => void }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  /** Valida las contraseñas y las establece en la cuenta. */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setConfirmError("");
    setErrorMessage("");

    const passErr = validatePassword(newPassword);
    const confirmErr = validateConfirmPassword(newPassword, confirmPassword);
    if (passErr) { setPasswordError(passErr); return; }
    if (confirmErr) { setConfirmError(confirmErr); return; }

    setLoading(true);
    try {
      const result = await userService.setPassword(newPassword);
      setSuccessMessage(result.message);
      setNewPassword("");
      setConfirmPassword("");
      onSuccess();
    } catch {
      setErrorMessage("No pudimos establecer la contraseña, intentá de nuevo");
    } finally {
      setLoading(false);
    }
  };

  if (successMessage) {
    return (
      <article className="w-full bg-primary/10 rounded-xl p-5 border border-primary/30">
        <p className="text-sm font-body font-semibold text-primary text-center">
          {successMessage}
        </p>
      </article>
    );
  }

  return (
    <article className="w-full bg-white rounded-xl p-5 shadow border border-neutral">
      <h3 className="font-heading font-semibold text-tertiary text-sm mb-3">
        Agregar contraseña
      </h3>
      <p className="font-body text-xs text-gray-500 mb-4">
        Tu cuenta usa Google. Agregá una contraseña para también poder iniciar sesión con email.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Input
          id="set-new-password"
          name="newPassword"
          type="password"
          label="Nueva contraseña"
          placeholder="Mínimo 6 caracteres"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          error={passwordError}
          helperText="Mínimo 6 caracteres"
        />
        <Input
          id="set-confirm-password"
          name="confirmPassword"
          type="password"
          label="Confirmar contraseña"
          placeholder="Repetí la contraseña"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={confirmError}
        />
        {errorMessage && (
          <p className="text-xs text-red-500 font-body">{errorMessage}</p>
        )}
        <Button type="submit" variant="primary" fullWidth loading={loading} disabled={loading}>
          Guardar contraseña
        </Button>
      </form>
    </article>
  );
}
