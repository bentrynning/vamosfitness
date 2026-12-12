"use client";

import { useRef, useState } from "react";
import { formatDate } from "@/lib/i18n";
import { isInstagramFeed, type InstagramFeedState, type InstagramPost } from "@/lib/instagram";
import { instagramUrl } from "@/lib/brand";
import { useLocale, useMessages } from "./locale-provider";
import { Button, ButtonLink, FormMessage } from "./ui";
import InstagramMedia from "./instagram-media";

export default function InstagramGallery({ initial }: { initial: InstagramFeedState }) {
  const { instagram: text } = useMessages();
  const locale = useLocale();
  const [posts, setPosts] = useState<InstagramPost[]>(initial.status === "ready" ? initial.feed.posts : []);
  const [cursor, setCursor] = useState(initial.status === "ready" ? initial.feed.nextCursor : null);
  const [status, setStatus] = useState(initial.status);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const inFlight = useRef(false);

  async function loadMore() {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch(`/api/instagram${cursor ? `?after=${encodeURIComponent(cursor)}` : ""}`);
      if (!response.ok) {
        setFailed(true);
        return;
      }
      const feed: unknown = await response.json();
      if (!isInstagramFeed(feed) || (cursor !== null && feed.nextCursor === cursor)) {
        setFailed(true);
        return;
      }
      setPosts(previous => {
        const existing = new Set(previous.map(post => post.id));
        return [...previous, ...feed.posts.filter(post => !existing.has(post.id))];
      });
      setCursor(feed.nextCursor);
      setStatus("ready");
    } catch (error) {
      if (!(error instanceof TypeError || error instanceof SyntaxError)) throw error;
      setFailed(true);
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-line py-5">
        <p className="text-[15px] text-muted">{text.account}</p>
        <ButtonLink href={instagramUrl} target="_blank" rel="noopener noreferrer" variant="text">{text.follow}</ButtonLink>
      </div>
      {status !== "ready" && <p className="mb-6 max-w-[65ch] text-[16px] text-muted">{status === "not_configured" ? text.notConnected : text.unavailable}</p>}
      {status === "ready" && posts.length === 0 && cursor === null && <p className="mb-6 text-[16px] text-muted">{text.empty}</p>}
      <div className="grid grid-cols-1 gap-x-7 gap-y-12 tablet:grid-cols-2 laptop:grid-cols-3" aria-busy={loading}>
        {posts.map(post => (
          <figure key={post.id} className="min-w-0">
            <div className="flex snap-x snap-mandatory overflow-x-auto bg-surface" tabIndex={post.media.length > 1 ? 0 : undefined} aria-label={post.media.length > 1 ? text.carousel : undefined}>
              {post.media.map((media, index) => (
                <div key={media.id} className="aspect-[4/5] w-full shrink-0 snap-start" role="group" aria-label={`${text.mediaItem} ${index + 1} / ${post.media.length}`}>
                  <InstagramMedia {...media} label={post.caption || (media.type === "VIDEO" ? text.video : text.imageAlt)} error={text.mediaFailed} className="h-full" />
                </div>
              ))}
            </div>
            <figcaption className="pt-4">
              <div className="mb-3 flex items-center justify-between gap-3 text-[12px] text-muted">
                <time dateTime={post.timestamp}>{formatDate(new Date(post.timestamp), locale)}</time>
                <span>{post.media.length > 1 ? `${post.media.length} ${text.items}` : post.media[0].type === "VIDEO" ? text.video : text.photo}</span>
              </div>
              {post.caption && <p className="line-clamp-4 whitespace-pre-wrap text-[15px] leading-normal">{post.caption}</p>}
              {post.media.length > 1 && <p className="mt-2 text-[12px] text-muted">{text.carouselHelp}</p>}
              <ButtonLink href={post.permalink} target="_blank" rel="noopener noreferrer" variant="text" size="sm" className="mt-3">{text.viewPost}</ButtonLink>
            </figcaption>
          </figure>
        ))}
      </div>
      {failed && <FormMessage tone="error" className="mt-8">{text.loadFailed}</FormMessage>}
      {(cursor !== null || status === "unavailable") && (
        <Button type="button" variant="outline" className="mt-8" disabled={loading} onClick={loadMore}>
          {loading ? text.loading : failed || status === "unavailable" ? text.retry : text.loadMore}
        </Button>
      )}
    </div>
  );
}
