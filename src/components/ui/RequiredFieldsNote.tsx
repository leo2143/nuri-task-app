interface RequiredFieldsNoteProps {
  darkMode?: boolean;
  className?: string;
}

/** Aviso breve de que los campos marcados con * son obligatorios para continuar. */
export default function RequiredFieldsNote({
  darkMode = false,
  className = "",
}: RequiredFieldsNoteProps) {
  const styles = darkMode ? "text-white/70" : "text-tertiary";

  return (
    <p className={`text-xs font-body ${styles} ${className}`.trim()}>
      * Campos obligatorios para continuar
    </p>
  );
}
