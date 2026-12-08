/// <reference types="bun-types" />

import { describe, expect, test } from "bun:test";
import { slugify } from "./content-types";
import { formatDate, resolveLocale } from "./i18n";
import { getPostField } from "./post-localization";

describe("locale preferences", () => {
  test("accepts supported languages and defaults invalid values to Swedish", () => {
    expect(resolveLocale("sv")).toBe("sv");
    expect(resolveLocale("en")).toBe("en");
    expect(resolveLocale("fr")).toBe("sv");
    expect(resolveLocale(undefined)).toBe("sv");
  });

  test("formats dates in the selected language", () => {
    const date = new Date("2026-03-05T00:00:00Z");
    expect(formatDate(date, "en")).toBe("5 Mar 2026");
    expect(formatDate(date, "sv")).toBe("5 mars 2026");
  });
});

describe("program update translations", () => {
  test("selects Swedish text without changing English content", () => {
    const post = { title: "New program", titleSv: "Nytt program", content: "English text", contentSv: "Svensk text" };
    expect(getPostField(post, "title", "sv")).toEqual({ text: "Nytt program", language: "sv" });
    expect(getPostField(post, "content", "en")).toEqual({ text: "English text", language: "en" });
  });

  test("falls back per field for legacy posts and blank translations", () => {
    const post = { title: "New program", titleSv: "Nytt program", content: "English text", contentSv: "  " };
    expect(getPostField(post, "title", "sv")).toEqual({ text: "Nytt program", language: "sv" });
    expect(getPostField(post, "content", "sv")).toEqual({ text: "English text", language: "en" });
    expect(getPostField({ title: "Existing post" }, "title", "sv")).toEqual({ text: "Existing post", language: "en" });
  });

  test("keeps Swedish letters readable in generated web addresses", () => {
    expect(slugify("Årets övningar för målvakter")).toBe("arets-ovningar-for-malvakter");
  });
});
