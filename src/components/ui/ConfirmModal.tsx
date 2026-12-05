import { useEffect, useRef, useState } from "react";
import Button from "./Button";
import {
  nuriAlertaCuidado,
  nuriAlertaError,
  nuriAlertaExito,
  nuriPausar,
  nuriReabrir,
  nuriReanudar,
} from "../../assets/ilustrations";
import { close } from "../../assets/svg-icons";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "success" | "reopen" | "pause" | "resume";
  loading?: boolean;
}

const illustrationMap = {
  danger: nuriAlertaError,
  warning: nuriAlertaCuidado,
  success: nuriAlertaExito,
  reopen: nuriReabrir,
  pause: nuriPausar,
  resume: nuriReanudar,
} as const;

const borderColorMap = {
  danger: "border-[#962F2F]",
  warning: "border-[#FFDB25]",
  success: "border-primary",
  reopen: "border-primary",
  pause: "border-primary",
  resume: "border-primary",
} as const;

const glowMap = {
  danger: "shadow-[inset_0_8px_24px_rgba(150,47,47,0.2)]",
  warning: "shadow-[inset_0_8px_24px_rgba(255,219,37,0.2)]",
  success: "shadow-[inset_0_8px_24px_rgba(47,150,133,0.2)]",
  reopen: "shadow-[inset_0_8px_24px_rgba(47,150,133,0.2)]",
  pause: "shadow-[inset_0_8px_24px_rgba(47,150,133,0.2)]",
  resume: "shadow-[inset_0_8px_24px_rgba(47,150,133,0.2)]",
} as const;

const spacing = {
  card: "pt-[68px] pb-7",
  title: "mt-4",
  message: "mt-4",
  actions: "mt-[41px]",
} as const;

/** Modal de confirmación con ilustración y estilo según la variante, basado en `dialog`. */
export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "danger",
  loading = false,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  const illustration = illustrationMap[variant];
  const hasCancel = Boolean(cancelText) && variant !== "danger";

  useEffect(() => {
    let openTimer: ReturnType<typeof setTimeout> | undefined;
    let closeTimer: ReturnType<typeof setTimeout> | undefined;

    if (isOpen) {
      setShouldRender(true);
      openTimer = setTimeout(() => {
        dialogRef.current?.showModal();
        setIsAnimating(true);
      }, 10);
    } else {
      setIsAnimating(false);
      closeTimer = setTimeout(() => {
        dialogRef.current?.close();
        setShouldRender(false);
      }, 300);
    }

    return () => {
      if (openTimer !== undefined) clearTimeout(openTimer);
      if (closeTimer !== undefined) clearTimeout(closeTimer);
    };
  }, [isOpen]);

  if (!shouldRender) return null;

  return (
    <dialog
      ref={dialogRef}
      className="nuri-dialog nuri-dialog-center"
      aria-labelledby="modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <button
        type="button"
        className="nuri-dialog-backdrop"
        aria-label="Cerrar modal"
        onClick={onClose}
      />
      <div
        className={`
          relative z-10
          bg-neutral max-w-[329px] w-full mx-auto px-[23px] rounded-2xl ${spacing.card}
          border-[3px] ${borderColorMap[variant]} ${glowMap[variant]}
          transform transition-all duration-300 ease-out
          ${isAnimating ? "scale-100 opacity-100" : "scale-95 opacity-0"}
        `}
      >
        <button
          type="button"
          onClick={onClose}
          className={`absolute top-[21px] right-[23px] text-tertiary hover:text-secondary
                   transition-colors duration-200 focus:outline-none`}
          aria-label="Cerrar modal"
        >
          <img src={close} alt="cerrar" className="w-6 h-6" />
        </button>

        <div className="flex justify-center">
          <img
            src={illustration}
            alt="Nuri"
            className="w-[127px] h-[118px] object-contain"
          />
        </div>

        <h2
          id="modal-title"
          className={`font-heading font-bold text-tertiary text-center text-lg text-secondary-dark ${spacing.title}`}
        >
          {title}
        </h2>

        <p
          className={`text-tertiary text-center font-body text-sm font-medium text-[#37241C] whitespace-pre-line ${spacing.message}`}
        >
          {message}
        </p>

        <div className={`flex flex-col ${spacing.actions}`}>
          <Button
            onClick={onConfirm}
            loading={loading}
            disabled={loading}
            variant="primary"
            fullWidth
            className="!h-[39px] !py-0 !rounded-[9px] !text-base !text-neutral"
          >
            {confirmText}
          </Button>

          {hasCancel && (
            <Button
              onClick={onClose}
              disabled={loading}
              variant="ghost"
              fullWidth
              className="!py-2 font-body text-base text-tertiary/50 font-bold hover:text-tertiary"
            >
              {cancelText}
            </Button>
          )}
        </div>
      </div>
    </dialog>
  );
}
