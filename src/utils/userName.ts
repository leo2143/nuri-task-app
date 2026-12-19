export const USER_NAME_MAX_LENGTH = 14;

/** Nombre para el saludo: completo si entra en el máximo; si no, solo la primera palabra. */
export const getGreetingName = (name: string = ""): string => {
  const trimmed = name.trim();
  return trimmed.length <= USER_NAME_MAX_LENGTH
    ? trimmed
    : trimmed.split(/\s+/)[0];
};
