/**
 * Tipo de fecha a mostrar:
 * - instant: un momento (createdAt, completedAt); se muestra en la zona de la app (APP_TIME_ZONE).
 * - calendarDate: un día de calendario (dueDate, guardada como YYYY-MM-DDT12:00:00Z); se muestra como el Y-M-D
 *   guardado, sin corrimiento por zona horaria.
 */
export type DateKind = "instant" | "calendarDate";

/** Zona fija con la que el servidor interpreta y muestra los instantes */
const APP_TIME_ZONE = "America/Argentina/Buenos_Aires";

/** Estilo de la fecha: medium ("1 ene 2024") o numeric ("01/01/2024"). */
export type DateStyle = "medium" | "numeric";

interface DateDisplayOptions {
  kind?: DateKind;
  style?: DateStyle;
}

const STYLE_OPTIONS: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  medium: { dateStyle: "medium" },
  numeric: { day: "2-digit", month: "2-digit", year: "numeric" },
};

/** Fecha de calendario → "YYYY-MM-DD" (día UTC guardado), formato de los inputs de fecha. */
export function toDateInputValue(date: Date | string): string {
  return new Date(date).toISOString().slice(0, 10);
}

/** "YYYY-MM-DD" → fecha de calendario como la guarda la API (mediodía UTC). */
export function toCalendarDateIso(ymd: string): string {
  return `${ymd}T12:00:00.000Z`;
}

/**
 * Formatea una fecha según su tipo y estilo (por defecto, medio: "1 ene 2024").
 * @param date Fecha válida
 */
export function formatDate(
  date: Date,
  locale: string,
  { kind = "instant", style = "medium" }: DateDisplayOptions = {},
): string {
  return new Intl.DateTimeFormat(locale, {
    ...STYLE_OPTIONS[style],
    timeZone: kind === "calendarDate" ? "UTC" : APP_TIME_ZONE,
  }).format(date);
}
