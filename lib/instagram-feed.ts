import { instagramPostUrl, isInstagramCursor, isInstagramMediaUrl, isRecord, type InstagramFeed, type InstagramFeedState, type InstagramMedia, type InstagramPost } from "./instagram";

type FeedErrorCode = "not_configured" | "unavailable" | "invalid_cursor";

export class InstagramFeedError extends Error {
  constructor(public readonly code: FeedErrorCode) {
    super(`Instagram feed: ${code}`);
    this.name = "InstagramFeedError";
  }
}

function parseMedia(value: unknown): InstagramMedia | null {
  if (!isRecord(value) || typeof value.id !== "string" || (value.media_type !== "IMAGE" && value.media_type !== "VIDEO")) {
    throw new InstagramFeedError("unavailable");
  }
  if (value.media_url == null) return null;
  if (!isInstagramMediaUrl(value.media_url) || (value.thumbnail_url != null && !isInstagramMediaUrl(value.thumbnail_url))) {
    throw new InstagramFeedError("unavailable");
  }
  return {
    id: value.id,
    type: value.media_type,
    url: value.media_url,
    thumbnail: typeof value.thumbnail_url === "string" ? value.thumbnail_url : null,
  };
}

function parsePost(value: unknown): InstagramPost | null {
  if (!isRecord(value) || typeof value.id !== "string") throw new InstagramFeedError("unavailable");
  let media: InstagramMedia[];
  if (value.media_type === "CAROUSEL_ALBUM") {
    if (!isRecord(value.children) || !Array.isArray(value.children.data)
      || (value.children.paging !== undefined && (!isRecord(value.children.paging) || value.children.paging.next !== undefined))) {
      throw new InstagramFeedError("unavailable");
    }
    media = value.children.data.map(parseMedia).filter(item => item !== null);
  } else {
    const item = parseMedia(value);
    media = item ? [item] : [];
  }
  if (media.length === 0) return null;
  if (typeof value.permalink !== "string" || typeof value.timestamp !== "string" || !Number.isFinite(Date.parse(value.timestamp))
    || (value.caption !== undefined && typeof value.caption !== "string")) throw new InstagramFeedError("unavailable");
  const permalink = instagramPostUrl(value.permalink);
  if (!permalink) throw new InstagramFeedError("unavailable");
  return { id: value.id, caption: typeof value.caption === "string" ? value.caption : "", permalink, timestamp: value.timestamp, media };
}

export async function requestInstagramFeed(config: { accessToken?: string; accountId?: string }, cursor?: string): Promise<InstagramFeed> {
  if (cursor !== undefined && !isInstagramCursor(cursor)) throw new InstagramFeedError("invalid_cursor");
  if (!config.accessToken || !config.accountId || !/^\d+$/.test(config.accountId)) throw new InstagramFeedError("not_configured");
  const url = new URL(`https://graph.instagram.com/v27.0/${config.accountId}/media`);
  url.searchParams.set("fields", "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children.limit(100){id,media_type,media_url,thumbnail_url}");
  url.searchParams.set("limit", "12");
  if (cursor) url.searchParams.set("after", cursor);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${config.accessToken}` },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    if (error instanceof TypeError || error instanceof DOMException) throw new InstagramFeedError("unavailable");
    throw error;
  }
  if (!response.ok) throw new InstagramFeedError("unavailable");
  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError || error instanceof DOMException) throw new InstagramFeedError("unavailable");
    throw error;
  }
  if (!isRecord(body) || !Array.isArray(body.data)) throw new InstagramFeedError("unavailable");
  let nextCursor: string | null = null;
  if (body.paging !== undefined) {
    if (!isRecord(body.paging)) throw new InstagramFeedError("unavailable");
    if (body.paging.next !== undefined) {
      const after = isRecord(body.paging.cursors) ? body.paging.cursors.after : undefined;
      if (typeof body.paging.next !== "string" || !isInstagramCursor(after) || after === cursor) throw new InstagramFeedError("unavailable");
      nextCursor = after;
    }
  }
  const posts = body.data.map(parsePost).filter(post => post !== null);
  return { posts, nextCursor };
}

export function getInstagramFeed(cursor?: string) {
  return requestInstagramFeed({ accessToken: process.env.INSTAGRAM_ACCESS_TOKEN, accountId: process.env.INSTAGRAM_ACCOUNT_ID }, cursor);
}

export async function getInstagramFeedState(): Promise<InstagramFeedState> {
  try {
    return { status: "ready", feed: await getInstagramFeed() };
  } catch (error) {
    if (!(error instanceof InstagramFeedError)) throw error;
    if (error.code === "not_configured") return { status: "not_configured" };
    console.error("Instagram feed could not be loaded:", error.code);
    return { status: "unavailable" };
  }
}
