import { useState, useEffect } from "react";

/** Aviso fijo que se muestra mientras el navegador no tiene conexión. */
export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);

    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);

    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-yellowCheap px-4 py-2 text-center font-body text-sm font-semibold text-tertiary-dark">
      Sin conexión — mostrando datos guardados
    </div>
  );
}
