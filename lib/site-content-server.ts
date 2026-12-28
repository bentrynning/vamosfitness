import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { contentItems } from "@/db/schema";
import defaultNotice from "./default-privacy-notice.json";
import {
  defaultAppPageCopy,
  defaultHeroCopy,
  isAppPageCopy,
  isHeroCopy,
  isPrivacyContent,
  type AppPageCopy,
  type HeroContent,
  type HeroCopy,
  type PrivacyContent,
} from "./site-content";
import type { ProcessedHeroImage } from "./hero-image";

const settingsType = "site-content";
const imageType = "site-image";
const heroSlug = "hero";
const privacySlug = "privacy-notice";
const appPageSlug = "app-page";

function settingsFilter(type: string, slug: string) {
  return and(eq(contentItems.type, type), eq(contentItems.slug, slug));
}

export async function getHeroContent(): Promise<HeroContent> {
  const [item] = await db.select({ data: contentItems.data }).from(contentItems)
    .where(settingsFilter(settingsType, heroSlug)).limit(1);
  if (!item) return { copy: defaultHeroCopy(), imageVersion: null };
  const { copy, imageVersion } = item.data;
  if (!isHeroCopy(copy) || (imageVersion !== null && (typeof imageVersion !== "string" || !/^[a-f0-9]{64}$/.test(imageVersion)))) {
    throw new Error("Stored homepage hero content is invalid");
  }
  return { copy, imageVersion };
}

export async function getPrivacyContent(): Promise<PrivacyContent> {
  const [item] = await db.select({ data: contentItems.data }).from(contentItems)
    .where(settingsFilter(settingsType, privacySlug)).limit(1);
  if (!item) return { content: defaultNotice.join("\n\n"), contentSv: "" };
  if (!isPrivacyContent(item.data)) throw new Error("Stored privacy notice is invalid");
  return item.data;
}

export async function savePrivacyContent(content: PrivacyContent) {
  await db.insert(contentItems).values({
    type: settingsType,
    slug: privacySlug,
    published: true,
    data: content,
  }).onConflictDoUpdate({
    target: [contentItems.type, contentItems.slug],
    set: { data: content, published: true, updatedAt: new Date() },
  });
}

export async function getAppPageContent(): Promise<AppPageCopy> {
  const [item] = await db.select({ data: contentItems.data }).from(contentItems)
    .where(settingsFilter(settingsType, appPageSlug)).limit(1);
  if (!item) return defaultAppPageCopy();
  if (!isAppPageCopy(item.data.copy)) throw new Error("Stored app page content is invalid");
  return item.data.copy;
}

export async function saveAppPageContent(copy: AppPageCopy) {
  await db.insert(contentItems).values({
    type: settingsType,
    slug: appPageSlug,
    published: true,
    data: { copy },
  }).onConflictDoUpdate({
    target: [contentItems.type, contentItems.slug],
    set: { data: { copy }, published: true, updatedAt: new Date() },
  });
}

export async function saveHeroContent(copy: HeroCopy, image: ProcessedHeroImage | null | undefined) {
  return db.transaction(async (tx) => {
    const [existing] = await tx.select({ data: contentItems.data }).from(contentItems)
      .where(settingsFilter(settingsType, heroSlug)).limit(1);
    const previousVersion = existing?.data.imageVersion;
    if (previousVersion !== undefined && previousVersion !== null && (typeof previousVersion !== "string" || !/^[a-f0-9]{64}$/.test(previousVersion))) {
      throw new Error("Stored homepage hero image version is invalid");
    }

    let imageVersion = previousVersion ?? null;
    if (image === null) {
      await tx.delete(contentItems).where(settingsFilter(imageType, heroSlug));
      imageVersion = null;
    } else if (image) {
      await tx.insert(contentItems).values({
        type: imageType,
        slug: heroSlug,
        published: true,
        data: image,
      }).onConflictDoUpdate({
        target: [contentItems.type, contentItems.slug],
        set: { data: image, published: true, updatedAt: new Date() },
      });
      imageVersion = image.version;
    }

    await tx.insert(contentItems).values({
      type: settingsType,
      slug: heroSlug,
      published: true,
      data: { copy, imageVersion },
    }).onConflictDoUpdate({
      target: [contentItems.type, contentItems.slug],
      set: { data: { copy, imageVersion }, published: true, updatedAt: new Date() },
    });

    return imageVersion;
  });
}

export async function getHeroImage(): Promise<ProcessedHeroImage | null> {
  const [item] = await db.select({ data: contentItems.data }).from(contentItems)
    .where(settingsFilter(imageType, heroSlug)).limit(1);
  if (!item) return null;
  const { version, base64 } = item.data;
  if (typeof version !== "string" || !/^[a-f0-9]{64}$/.test(version) || typeof base64 !== "string") {
    throw new Error("Stored homepage hero image is invalid");
  }
  return { version, base64 };
}
