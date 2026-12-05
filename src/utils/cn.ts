/** Une clases CSS ignorando valores falsy y colapsa los espacios repetidos. */
export function cn(...classes: (string | boolean | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}
