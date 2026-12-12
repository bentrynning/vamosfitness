import type { Locale } from "./i18n";

export type FieldType = "text" | "textarea" | "slug" | "boolean" | "number" | "url";

export interface FieldDef {
  name: string;
  type: FieldType;
  label: string;
  labelSv: string;
  language?: Locale;
  required?: boolean;
  /** For slug fields: auto-generate from this sibling field */
  slugFrom?: string;
}

export interface ContentType {
  /** URL-safe identifier used in routes, e.g. "posts" */
  name: string;
  label: string;
  labelSv: string;
  singularLabel: string;
  singularLabelSv: string;
  /**
   * Field definitions for this content type.
   *
   * Special conventions:
   *   - A field named "slug" (type "slug") is extracted to its own DB column and
   *     used in public URLs.
   *   - A field named "published" (type "boolean") is extracted to its own DB
   *     column and used to filter public API responses.
   */
  fields: FieldDef[];
}

// ─── Register content types here ────────────────────────────────────────────
// Adding a new content type only requires a new entry in this array.
// No new API routes or admin pages are needed.
// ─────────────────────────────────────────────────────────────────────────────

export const contentTypes: ContentType[] = [
  {
    name: "posts",
    label: "Program updates",
    labelSv: "Programnyheter",
    singularLabel: "Update",
    singularLabelSv: "Uppdatering",
    fields: [
      { name: "title",     type: "text",     label: "Update title (English)", labelSv: "Rubrik (engelska)", required: true, language: "en" },
      { name: "slug",      type: "slug",     label: "URL slug", labelSv: "Webbadress", required: true, slugFrom: "title" },
      { name: "content",   type: "textarea", label: "What's new? (English)", labelSv: "Vad är nytt? (engelska)", required: true, language: "en" },
      { name: "titleSv",   type: "text",     label: "Update title (Swedish)", labelSv: "Rubrik (svenska)", language: "sv" },
      { name: "contentSv", type: "textarea", label: "What's new? (Swedish)", labelSv: "Vad är nytt? (svenska)", language: "sv" },
      { name: "instagramMediaUrl", type: "url", label: "Instagram media URL (optional)", labelSv: "Länk till Instagrammedia (valfritt)" },
      { name: "published", type: "boolean",  label: "Publish on the website", labelSv: "Publicera på webbplatsen" },
    ],
  },
  {
    name: "services",
    label: "Training notes",
    labelSv: "Träningsanteckningar",
    singularLabel: "Training note",
    singularLabelSv: "Träningsanteckning",
    fields: [
      { name: "title",       type: "text",     label: "Title", labelSv: "Titel", required: true },
      { name: "slug",        type: "slug",     label: "Slug", labelSv: "Webbadress", required: true, slugFrom: "title" },
      { name: "description", type: "textarea", label: "Description", labelSv: "Beskrivning", required: true },
      { name: "published",   type: "boolean",  label: "Published", labelSv: "Publicerad" },
    ],
  },
];

export function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function getContentType(name: string): ContentType | undefined {
  return contentTypes.find((ct) => ct.name === name);
}
