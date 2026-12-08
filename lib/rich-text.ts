import type { JSONContent } from "@tiptap/core";
import type { FieldDef } from "./content-types";

export type TextFormat = "plain" | "markdown";

export function getTextFormat(data: Record<string, unknown>, field: string): TextFormat {
  return data[`${field}Format`] === "markdown" ? "markdown" : "plain";
}

export function getTextFormats(data: Record<string, unknown>, fields: FieldDef[]) {
  const formats: Record<string, "markdown"> = {};
  for (const field of fields) {
    const key = `${field.name}Format`;
    if (field.type === "textarea" && data[key] === "markdown") formats[key] = "markdown";
  }
  return formats;
}

export function plainTextDocument(value: string): JSONContent {
  const content: JSONContent[] = [];
  value.split(/\r\n?|\n/).forEach((line, index) => {
    if (index > 0) content.push({ type: "hardBreak" });
    if (line) content.push({ type: "text", text: line });
  });
  return { type: "doc", content: [{ type: "paragraph", content }] };
}
