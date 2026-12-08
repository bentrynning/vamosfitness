import Link from "next/link";
import type { ContentItem } from "@/db/schema";
import { postDate } from "@/lib/posts";
import { instagramUrl } from "@/lib/brand";
import { Arrow } from "./brand";
import { ButtonLink } from "./ui";

export default function Updates({ posts }: { posts: ContentItem[] }) {
  if (!posts.length) {
    return (
      <div className="empty-news">
        <div><h3>The next chapter is warming up.</h3><p>New programs and app news will land here. In the meantime, follow the training on Instagram.</p></div>
        <ButtonLink href={instagramUrl} variant="text">Follow Vamos <Arrow diagonal /></ButtonLink>
      </div>
    );
  }
  return <div>{posts.map(post => (
    <Link href={`/news/${post.slug}`} key={post.id} className="news-row">
      <time dateTime={post.createdAt.toISOString()}>{postDate(post.createdAt)}</time>
      <h2>{String(post.data.title ?? "")}</h2>
      <Arrow diagonal />
    </Link>
  ))}</div>;
}
