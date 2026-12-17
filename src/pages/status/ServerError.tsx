import StatusPage from "./StatusPage";

/** Página de error 500, error inesperado. */
export default function ServerError() {
  return (
    <StatusPage
      code="500"
      title="Ocurrió un error inesperado"
      message="¡Ups! Algo salió mal. Esperá un momento y volvé a intentar."
    />
  );
}
