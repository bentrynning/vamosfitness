import { getMessages, type Locale } from "./i18n";

export const heroFields = [
  "eyebrow",
  "headline",
  "accent",
  "description",
  "imageAlt",
  "primaryButton",
  "secondaryButton",
  "footnote",
  "stampTop",
  "stampBottom",
  "caption",
] as const;

export type HeroField = (typeof heroFields)[number];
export type HeroText = Record<HeroField, string>;
export type HeroCopy = Record<Locale, HeroText>;
export type HeroContent = { copy: HeroCopy; imageVersion: string | null };
export type PrivacyContent = { content: string; contentSv: string };
export type SiteSection = "hero" | "privacy";

export const heroFieldLimits: Record<HeroField, number> = {
  eyebrow: 120,
  headline: 150,
  accent: 60,
  description: 800,
  imageAlt: 200,
  primaryButton: 80,
  secondaryButton: 80,
  footnote: 100,
  stampTop: 40,
  stampBottom: 40,
  caption: 120,
};

export const privacyContentLimit = 100_000;
export const heroImageMaxBytes = 4 * 1024 * 1024;
export const heroImageOutputMaxBytes = 768 * 1024;

export function isSiteSection(value: string): value is SiteSection {
  return value === "hero" || value === "privacy";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function defaultHeroCopy(): HeroCopy {
  function forLocale(locale: Locale): HeroText {
    const text = getMessages(locale).home;
    return {
      eyebrow: text.eyebrow,
      headline: [text.heroFirst, text.heroSecond, text.heroThird].join("\n"),
      accent: text.heroAccent,
      description: [text.copyFirst, text.copySecond, text.copyThird].join("\n"),
      imageAlt: text.imageAlt,
      primaryButton: text.getApp,
      secondaryButton: text.explore,
      footnote: text.free,
      stampTop: text.byPlayers,
      stampBottom: text.forPlayers,
      caption: text.caption,
    };
  }

  return { en: forLocale("en"), sv: forLocale("sv") };
}

export function isHeroCopy(value: unknown): value is HeroCopy {
  if (!isRecord(value) || !isRecord(value.en) || !isRecord(value.sv)) return false;
  for (const locale of ["en", "sv"] as const) {
    const translation = value[locale];
    if (!isRecord(translation)) return false;
    for (const field of heroFields) {
      const text = translation[field];
      if (typeof text !== "string" || text.length > heroFieldLimits[field]) return false;
    }
  }
  const { headline, description, imageAlt } = value.en;
  return typeof headline === "string" && headline.trim().length > 0
    && typeof description === "string" && description.trim().length > 0
    && typeof imageAlt === "string" && imageAlt.trim().length > 0;
}

export function isPrivacyContent(value: unknown): value is PrivacyContent {
  return isRecord(value)
    && typeof value.content === "string"
    && value.content.trim().length > 0
    && value.content.length <= privacyContentLimit
    && typeof value.contentSv === "string"
    && value.contentSv.length <= privacyContentLimit;
}

export function getHeroField(copy: HeroCopy, field: HeroField, locale: Locale) {
  if (locale === "sv" && !copy.sv[field].trim()) {
    return { text: copy.en[field], language: "en" as const };
  }
  return { text: copy[locale][field], language: locale };
}
