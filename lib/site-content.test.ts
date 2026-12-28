/// <reference types="bun-types" />

import { describe, expect, test } from "bun:test";
import { MarkdownManager } from "@tiptap/markdown";
import defaultNotice from "./default-privacy-notice.json";
import { contentTypes } from "./content-types";
import { getTextFormat, getTextFormats, plainTextDocument } from "./rich-text";
import { appPageFieldLimits, defaultAppPageCopy, defaultHeroCopy, getAppPageField, getHeroField, heroFieldLimits, isAppPageCopy, isHeroCopy, isPrivacyContent, privacyContentLimit } from "./site-content";
import { richTextExtensions } from "./tiptap-extensions";

describe("editable site content", () => {
  test("uses the existing localized hero and falls back per empty Swedish field", () => {
    const copy = defaultHeroCopy();
    expect(isHeroCopy(copy)).toBe(true);
    copy.sv.headline = "  ";
    expect(getHeroField(copy, "headline", "sv")).toEqual({ text: copy.en.headline, language: "en" });
    expect(getHeroField(copy, "description", "sv")).toEqual({ text: copy.sv.description, language: "sv" });
  });

  test("rejects missing required hero text and values beyond their limits", () => {
    const copy = defaultHeroCopy();
    copy.en.imageAlt = "  ";
    expect(isHeroCopy(copy)).toBe(false);
    copy.en.imageAlt = "Footballer";
    copy.sv.headline = "x".repeat(heroFieldLimits.headline + 1);
    expect(isHeroCopy(copy)).toBe(false);
  });

  test("starts the app page from the existing text with an empty setup guide", () => {
    const copy = defaultAppPageCopy();
    expect(isAppPageCopy(copy)).toBe(true);
    expect(copy.en.guide).toBe("");
    copy.en.guide = "1. Create an account";
    expect(getAppPageField(copy, "guide", "sv")).toEqual({ text: "1. Create an account", language: "en" });
  });

  test("rejects an incomplete or oversized app page", () => {
    const copy = defaultAppPageCopy();
    copy.sv.guide = "x".repeat(appPageFieldLimits.guide + 1);
    expect(isAppPageCopy(copy)).toBe(false);
    copy.sv.guide = "";
    copy.en.intro = " ";
    expect(isAppPageCopy(copy)).toBe(false);
    expect(isAppPageCopy({ en: defaultAppPageCopy().en })).toBe(false);
  });

  test("requires an English notice and limits both translations", () => {
    expect(isPrivacyContent({ content: "Privacy", contentSv: "" })).toBe(true);
    expect(isPrivacyContent({ content: " ", contentSv: "Integritet" })).toBe(false);
    expect(isPrivacyContent({ content: "Privacy", contentSv: "x".repeat(privacyContentLimit + 1) })).toBe(false);
  });
});

describe("rich-text compatibility", () => {
  test("keeps formats separate for each translation and ignores unregistered fields", () => {
    const fields = contentTypes[0].fields;
    const data = { contentFormat: "markdown", contentSvFormat: "plain", titleFormat: "markdown" };
    expect(getTextFormats(data, fields)).toEqual({ contentFormat: "markdown" });
    expect(getTextFormat(data, "content")).toBe("markdown");
    expect(getTextFormat(data, "contentSv")).toBe("plain");
    expect(getTextFormat({}, "content")).toBe("plain");
  });

  test("preserves literal punctuation and line breaks when opening plain text", () => {
    const manager = new MarkdownManager({ extensions: richTextExtensions });
    const markdown = manager.serialize(plainTextDocument("Literal *stars* and [brackets]\nSecond line"));
    expect(markdown).toContain("\\*stars\\*");
    expect(markdown).toContain("\\[brackets\\]");
    expect(markdown).toContain("  \nSecond line");
  });

  test("does not turn legacy plain text into Markdown blocks after editing", () => {
    const manager = new MarkdownManager({ extensions: richTextExtensions, markedOptions: { gfm: false } });
    const original = "# Heading text\n- Not a list\n1. Not a numbered list\n    Indented\n\nLast line";
    const markdown = manager.serialize(plainTextDocument(original));
    const result = manager.parse(markdown);
    expect(result.content?.map(node => node.type)).toEqual(["paragraph"]);
    const inline = result.content?.[0].content ?? [];
    expect(inline.filter(node => node.type === "text").map(node => node.text).join("")).toContain("# Heading text- Not a list1. Not a numbered list    Indented");
    expect(inline.filter(node => node.type === "hardBreak")).toHaveLength(5);
  });

  test("keeps the imported notice text and links through editor serialization", () => {
    const manager = new MarkdownManager({ extensions: richTextExtensions, markedOptions: { gfm: false } });
    const original = manager.parse(defaultNotice.join("\n\n"));
    const reloaded = manager.parse(manager.serialize(original));
    expect(reloaded).toEqual(original);
  });
});
