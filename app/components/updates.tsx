import Link from "next/link";
import type { ContentItem } from "@/db/schema";
import { instagramUrl } from "@/lib/brand";
import { formatDate, getMessages, type Locale } from "@/lib/i18n";
import { getPostField } from "@/lib/post-localization";
import { Arrow } from "./brand";
import { ButtonLink } from "./ui";

export default function Updates({ posts, locale }: { posts: ContentItem[]; locale: Locale }) {
  const { news } = getMessages(locale);
  if (!posts.length) {
    return (
      <div className="empty-news">
        <div><h3>{news.emptyHeading}</h3><p>{news.emptyCopy}</p></div>
        <ButtonLink href={instagramUrl} variant="text">{news.follow} <Arrow diagonal /></ButtonLink>
      </div>
    );
  }
  return <div>{posts.map(post => {
    const title = getPostField(post.data, "title", locale);
    return (
      <Link href={`/news/${post.slug}`} key={post.id} className="news-row">
        <time dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt, locale)}</time>
        <h2 lang={title.language}>{title.text}</h2>
        <Arrow diagonal />
      </Link>
    );
  })}</div>;
}
