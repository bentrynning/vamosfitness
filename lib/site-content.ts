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
export type SiteSection = "hero" | "app" | "privacy";

export const appDetailFields = [
  ["detail1Title", "detail1Copy"],
  ["detail2Title", "detail2Copy"],
  ["detail3Title", "detail3Copy"],
] as const;

export const appPageFields = [
  "eyebrow",
  "heading",
  "accent",
  "intro",
  ...appDetailFields.flat(),
  "guideTitle",
  "guide",
] as const;

export type AppPageField = (typeof appPageFields)[number];
export type AppPageText = Record<AppPageField, string>;
export type AppPageCopy = Record<Locale, AppPageText>;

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

export const appPageFieldLimits: Record<AppPageField, number> = {
  eyebrow: 120,
  heading: 150,
  accent: 60,
  intro: 800,
  detail1Title: 120,
  detail1Copy: 800,
  detail2Title: 120,
  detail2Copy: 800,
  detail3Title: 120,
  detail3Copy: 800,
  guideTitle: 120,
  guide: 30_000,
};

export const privacyContentLimit = 100_000;
export const heroImageMaxBytes = 4 * 1024 * 1024;
export const heroImageOutputMaxBytes = 768 * 1024;

export function isSiteSection(value: string): value is SiteSection {
  return value === "hero" || value === "app" || value === "privacy";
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

export function defaultAppPageCopy(): AppPageCopy {
  function forLocale(locale: Locale): AppPageText {
    const text = getMessages(locale).appPage;
    const [first, second, third] = text.details;
    return {
      eyebrow: text.eyebrow,
      heading: text.heading,
      accent: text.accent,
      intro: text.intro,
      detail1Title: first.title,
      detail1Copy: first.copy,
      detail2Title: second.title,
      detail2Copy: second.copy,
      detail3Title: third.title,
      detail3Copy: third.copy,
      guideTitle: text.guideTitle,
      // Empty until an administrator writes it; the public section stays hidden.
      guide: "",
    };
  }

  return { en: forLocale("en"), sv: forLocale("sv") };
}

export function isAppPageCopy(value: unknown): value is AppPageCopy {
  if (!isRecord(value)) return false;
  for (const locale of ["en", "sv"] as const) {
    const translation = value[locale];
    if (!isRecord(translation)) return false;
    for (const field of appPageFields) {
      const text = translation[field];
      if (typeof text !== "string" || text.length > appPageFieldLimits[field]) return false;
    }
  }
  const { heading, intro } = value.en as AppPageText;
  return heading.trim().length > 0 && intro.trim().length > 0;
}

export function getAppPageField(copy: AppPageCopy, field: AppPageField, locale: Locale) {
  return getLocalizedField(copy, field, locale);
}

export function getHeroField(copy: HeroCopy, field: HeroField, locale: Locale) {
  return getLocalizedField(copy, field, locale);
}

/** Blank Swedish fields fall back to the English text. */
function getLocalizedField<Field extends string>(copy: Record<Locale, Record<Field, string>>, field: Field, locale: Locale) {
  if (locale === "sv" && !copy.sv[field].trim()) {
    return { text: copy.en[field], language: "en" as const };
  }
  return { text: copy[locale][field], language: locale };
}
