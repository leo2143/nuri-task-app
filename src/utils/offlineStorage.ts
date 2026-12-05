const PREFIX = "nuri_offline_";

/** Acceso a `localStorage` con prefijo `nuri_offline_` que ignora los errores de almacenamiento. */
export const offlineStorage = {
  /** Guarda `data` serializado bajo `key`. */
  save<T>(key: string, data: T): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(data));
    } catch {
      // localStorage lleno o no disponible
    }
  },

  /** Devuelve el valor guardado bajo `key`, o `null` si no existe o no se puede leer. */
  load<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  /** Elimina la entrada de `key`. */
  remove(key: string): void {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      // fallo silencioso
    }
  },

  /** Elimina todas las entradas con el prefijo de la app. */
  clear(): void {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(PREFIX)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch {
      // fallo silencioso
    }
  },
};
