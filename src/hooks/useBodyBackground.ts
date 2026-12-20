import { useEffect } from "react";

/** Aplica una clase de fondo al body mientras el componente está montado, para que las zonas seguras y el rebote del scroll tomen el color de la pantalla. */
export function useBodyBackground(className: string) {
  useEffect(() => {
    document.body.classList.add(className);
    return () => document.body.classList.remove(className);
  }, [className]);
}
