export function instagramPostUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || !["instagram.com", "www.instagram.com"].includes(url.hostname) || url.port || url.username || url.password) return null;
    const match = url.pathname.match(/^\/(p|reel|tv)\/([A-Za-z0-9_-]+)\/?$/);
    return match ? `https://www.instagram.com/${match[1]}/${match[2]}/` : null;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

export interface InstagramMedia {
  id: string;
  type: "IMAGE" | "VIDEO";
  url: string;
  thumbnail: string | null;
}

export function getArticleInstagramMedia(value: unknown): Pick<InstagramMedia, "url" | "type"> | null {
  if (typeof value !== "string") return null;
  const url = value.trim();
  if (!isInstagramMediaUrl(url)) return null;
  const path = new URL(url).pathname;
  if (/\.(mp4|webm)$/i.test(path)) return { url, type: "VIDEO" };
  if (/\.(jpe?g|png|webp|avif|gif)$/i.test(path)) return { url, type: "IMAGE" };
  return null;
}

export function isValidArticleInstagramUrl(value: unknown) {
  return value === undefined || (typeof value === "string" && !value.trim()) || getArticleInstagramMedia(value) !== null;
}

export const invalidArticleInstagramUrl = "Enter a direct Instagram image or video URL";

export interface InstagramPost {
  id: string;
  caption: string;
  permalink: string;
  timestamp: string;
  media: InstagramMedia[];
}

export interface InstagramFeed {
  posts: InstagramPost[];
  nextCursor: string | null;
}

export type InstagramFeedState =
  | { status: "ready"; feed: InstagramFeed }
  | { status: "not_configured" | "unavailable" };

export function isInstagramCursor(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_=-]{1,2048}$/.test(value);
}

export function isInstagramMediaUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port
      && ["cdninstagram.com", "fbcdn.net"].some(host => url.hostname === host || url.hostname.endsWith(`.${host}`));
  } catch (error) {
    if (error instanceof TypeError) return false;
    throw error;
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isInstagramFeed(value: unknown): value is InstagramFeed {
  return isRecord(value) && (value.nextCursor === null || isInstagramCursor(value.nextCursor))
    && Array.isArray(value.posts) && value.posts.every(post =>
      isRecord(post) && typeof post.id === "string" && typeof post.caption === "string"
      && typeof post.permalink === "string" && instagramPostUrl(post.permalink) === post.permalink
      && typeof post.timestamp === "string" && Number.isFinite(Date.parse(post.timestamp))
      && Array.isArray(post.media) && post.media.length > 0 && post.media.every(media =>
        isRecord(media) && typeof media.id === "string" && (media.type === "IMAGE" || media.type === "VIDEO")
        && isInstagramMediaUrl(media.url) && (media.thumbnail === null || isInstagramMediaUrl(media.thumbnail))));
}
