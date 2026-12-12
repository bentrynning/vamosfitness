import { afterEach, describe, expect, spyOn, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { GET as getInstagramPage } from "@/app/api/instagram/route";
import InstagramGallery from "@/app/components/instagram-gallery";
import InstagramMedia from "@/app/components/instagram-media";
import { LocaleProvider } from "@/app/components/locale-provider";
import { getArticleInstagramMedia, instagramPostUrl, isInstagramFeed, isValidArticleInstagramUrl } from "./instagram";
import { getInstagramFeedState, InstagramFeedError, requestInstagramFeed } from "./instagram-feed";

const config = { accountId: "123456", accessToken: "test-token-not-a-real-credential" };
const photo = { id: "1", media_type: "IMAGE", media_url: "https://scontent.cdninstagram.com/photo.jpg", permalink: "https://www.instagram.com/p/VamosPhoto/", timestamp: "2026-12-12T08:00:00+0000", caption: "On the pitch" };
let fetchSpy: ReturnType<typeof spyOn<typeof globalThis, "fetch">> | undefined;

afterEach(() => fetchSpy?.mockRestore());

describe("Instagram URLs and article media", () => {
  test("normalizes post/reel links and rejects non-Instagram or non-post addresses", () => {
    expect(instagramPostUrl(" https://instagram.com/reel/Vamos_123/?igsh=tracking ")).toBe("https://www.instagram.com/reel/Vamos_123/");
    expect(instagramPostUrl("https://www.instagram.com/p/Vamos-123")).toBe("https://www.instagram.com/p/Vamos-123/");
    for (const url of ["https://instagram.com.evil.test/p/post/", "https://evil.test/p/post/", "https://www.instagram.com/account/", "https://www.instagram.com/share/reel/post/", "http://instagram.com/p/post/", "https://user:password@instagram.com/p/post/", "javascript:alert(1)", "/p/post/", "https://instagram.com:444/p/post/"]) {
      expect(instagramPostUrl(url)).toBeNull();
    }
  });

  test("allows blank fields or direct media links and rejects page links and lookalike domains", () => {
    for (const empty of [undefined, "", " "]) expect(isValidArticleInstagramUrl(empty)).toBe(true);
    for (const url of [photo.permalink, "https://instagram.com/reel/Vamos/", "https://cdninstagram.com.example.org/video.mp4", "https://cdninstagram.com/file.html", null, 23]) {
      expect(isValidArticleInstagramUrl(url)).toBe(false);
    }
    const url = "https://video.fbcdn.net/example.MP4?v=signed";
    expect(getArticleInstagramMedia(` ${url} `)).toEqual({ type: "VIDEO", url });
    expect(getArticleInstagramMedia(photo.media_url)).toEqual({ type: "IMAGE", url: photo.media_url });
  });

  test("renders the direct file in a native image or video tag", () => {
    for (const [url, tag] of [[photo.media_url, "img"], ["https://video.fbcdn.net/clip.mp4", "video"]]) {
      const media = getArticleInstagramMedia(url);
      if (!media) throw new Error("Missing test media");
      const html = renderToStaticMarkup(createElement(InstagramMedia, { ...media, label: "Training session", error: "Could not load media" }));
      expect(html).toContain(`<${tag} src="${url}"`);
      expect(html).not.toContain("<iframe");
    }
  });
});

describe("Instagram feed", () => {
  test("renders the mocked feed and retrieves older posts with the gallery API cursor", async () => {
    const original = {
      INSTAGRAM_ACCOUNT_ID: process.env.INSTAGRAM_ACCOUNT_ID,
      INSTAGRAM_ACCESS_TOKEN: process.env.INSTAGRAM_ACCESS_TOKEN,
    };
    Object.assign(process.env, { INSTAGRAM_ACCOUNT_ID: config.accountId, INSTAGRAM_ACCESS_TOKEN: config.accessToken });
    const reel = { ...photo, id: "2", caption: "Training reel", media_type: "VIDEO", media_url: "https://video.fbcdn.net/reel.mp4", permalink: "https://www.instagram.com/reel/OlderReel/" };
    fetchSpy = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ data: [photo], paging: { next: "https://graph.instagram.com/next", cursors: { after: "older_posts" } } }))
      .mockResolvedValueOnce(Response.json({ data: [
        reel,
        { ...photo, id: "3", caption: "Training carousel", media_type: "CAROUSEL_ALBUM", children: { data: [photo, reel] } },
      ] }));

    try {
      const initial = await getInstagramFeedState();
      if (initial.status !== "ready") throw new Error(`Unexpected gallery state: ${initial.status}`);
      const render = (feed: typeof initial.feed) => renderToStaticMarkup(createElement(
        LocaleProvider, { locale: "en", children: createElement(InstagramGallery, { initial: { status: "ready", feed } }) },
      ));
      const firstPage = render(initial.feed);
      expect(firstPage).toContain(`<img src="${photo.media_url}"`);
      expect(firstPage).toContain("Show more posts");
      expect(firstPage).not.toContain("Training reel");
      const next = await getInstagramPage(new NextRequest(`http://localhost/api/instagram?after=${initial.feed.nextCursor}`));
      expect(next.status).toBe(200);
      const nextPage: unknown = await next.json();
      if (!isInstagramFeed(nextPage)) throw new Error("Invalid next gallery page");
      const expanded = render({ posts: [...initial.feed.posts, ...nextPage.posts], nextCursor: nextPage.nextCursor });
      expect(expanded).toContain("On the pitch");
      expect(expanded).toContain("Training reel");
      expect(expanded).toContain("Training carousel");
      expect(expanded).toContain(`<video src="${reel.media_url}"`);
      expect(expanded).toContain("2 photos / videos");
      expect(expanded).not.toContain("Show more posts");
      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(fetchSpy.mock.calls.map(([url]) => new URL(String(url)).searchParams.get("after"))).toEqual([null, "older_posts"]);
    } finally {
      for (const [key, value] of Object.entries(original)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  test("loads photos, videos and every carousel item, exposing only a safe next cursor", async () => {
    fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({
      data: [
        photo,
        { ...photo, id: "2", media_type: "VIDEO", thumbnail_url: "https://scontent.cdninstagram.com/poster.jpg", media_url: "https://video.fbcdn.net/video.mp4" },
        { ...photo, id: "3", media_type: "CAROUSEL_ALBUM", children: { data: [
          { id: "4", media_type: "IMAGE", media_url: photo.media_url },
          { id: "5", media_type: "VIDEO", media_url: "https://video.fbcdn.net/carousel.mp4" },
        ], paging: { cursors: { after: "child_cursor" } } } },
      ],
      paging: { next: `https://graph.instagram.com/123/media?access_token=${config.accessToken}`, cursors: { after: "next_cursor" } },
    }));
    const feed = await requestInstagramFeed(config, "previous_cursor");
    expect(feed.posts.map(post => post.media.map(media => media.type))).toEqual([["IMAGE"], ["VIDEO"], ["IMAGE", "VIDEO"]]);
    expect(feed.nextCursor).toBe("next_cursor");
    expect(isInstagramFeed(feed)).toBe(true);
    expect(JSON.stringify(feed)).not.toContain(config.accessToken);
    expect(JSON.stringify(feed)).not.toContain("graph.instagram.com");
    const [input, options] = fetchSpy.mock.calls[0];
    const url = new URL(String(input));
    expect(url.origin).toBe("https://graph.instagram.com");
    expect(url.pathname).toBe("/v27.0/123456/media");
    expect(url.searchParams.get("after")).toBe("previous_cursor");
    expect(url.searchParams.has("access_token")).toBe(false);
    expect(options?.headers).toEqual({ Authorization: `Bearer ${config.accessToken}` });
  });

  test("distinguishes missing setup from an empty feed and stops pagination at the end", async () => {
    fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ data: [], paging: { cursors: { after: "last_cursor" } } }));
    await expect(requestInstagramFeed({})).rejects.toMatchObject({ code: "not_configured" });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(await requestInstagramFeed(config)).toEqual({ posts: [], nextCursor: null });
  });

  test("skips missing media without dropping other posts or the pagination cursor", async () => {
    const missing = { id: "2", media_type: "VIDEO" };
    fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({
      data: [
        photo,
        missing,
        { ...photo, id: "3", media_type: "CAROUSEL_ALBUM", children: { data: [missing, photo] } },
        { ...photo, id: "4", media_type: "CAROUSEL_ALBUM", children: { data: [missing] } },
      ],
      paging: { next: "https://graph.instagram.com/next", cursors: { after: "older_posts" } },
    }));

    const feed = await requestInstagramFeed(config);
    expect(feed.posts.map(post => [post.id, post.media.map(item => item.id)])).toEqual([["1", ["1"]], ["3", ["1"]]]);
    expect(feed.nextCursor).toBe("older_posts");
  });

  test("rejects invalid cursors before fetching and prevents pagination loops", async () => {
    fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ data: [photo], paging: { next: "https://graph.instagram.com/next", cursors: { after: "same_cursor" } } }));
    await expect(requestInstagramFeed(config, "https://evil.test/")).rejects.toMatchObject({ code: "invalid_cursor" });
    expect(fetchSpy).not.toHaveBeenCalled();
    await expect(requestInstagramFeed(config, "same_cursor")).rejects.toMatchObject({ code: "unavailable" });
  });

  test("surfaces expired tokens, transport errors and malformed media without a success-shaped feed", async () => {
    fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ error: { message: config.accessToken } }, { status: 401 }));
    await expect(requestInstagramFeed(config)).rejects.toMatchObject({ code: "unavailable", message: "Instagram feed: unavailable" });
    fetchSpy.mockRejectedValue(new TypeError("network failed"));
    await expect(requestInstagramFeed(config)).rejects.toBeInstanceOf(InstagramFeedError);
    fetchSpy.mockResolvedValue(Response.json({ data: [{ ...photo, media_url: "https://evil.test/image.jpg" }] }));
    await expect(requestInstagramFeed(config)).rejects.toMatchObject({ code: "unavailable" });
    fetchSpy.mockResolvedValue(Response.json({ data: [{ ...photo, media_type: "CAROUSEL_ALBUM", children: { data: [], paging: { next: "more" } } }] }));
    await expect(requestInstagramFeed(config)).rejects.toMatchObject({ code: "unavailable" });
  });
});
