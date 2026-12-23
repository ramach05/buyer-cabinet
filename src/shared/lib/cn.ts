type ClassValue = string | false | null | undefined;

/** Склеивает классы, отбрасывая пустые ветки условий. */
export const cn = (...values: ClassValue[]): string => values.filter(Boolean).join(" ");
