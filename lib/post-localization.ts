import type { Locale } from "./i18n";

export function getPostField(data: Record<string, unknown>, field: "title" | "content", locale: Locale) {
  const translation = data[`${field}Sv`];
  if (locale === "sv" && typeof translation === "string" && translation.trim()) {
    return { text: translation, language: "sv" as const };
  }
  const original = data[field];
  return { text: typeof original === "string" ? original : "", language: "en" as const };
}
