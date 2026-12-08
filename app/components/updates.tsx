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
      <div className="flex items-center justify-between gap-7.5 border-t border-line py-9 max-tablet:flex-col max-tablet:items-start max-tablet:gap-3.75">
        <div>
          <h3 className="mb-2 text-[29px] font-semibold">{news.emptyHeading}</h3>
          <p className="max-w-[54ch] text-[16px] text-muted">{news.emptyCopy}</p>
        </div>
        <ButtonLink href={instagramUrl} variant="text">{news.follow} <Arrow diagonal /></ButtonLink>
      </div>
    );
  }
  return <div>{posts.map(post => {
    const title = getPostField(post.data, "title", locale);
    return (
      <Link href={`/news/${post.slug}`} key={post.id} className="group grid grid-cols-[150px_1fr_28px] items-center gap-7.5 border-t border-line py-7 last:border-b max-tablet:grid-cols-[1fr_20px] max-tablet:gap-3 max-tablet:py-5.75">
        <time className="text-[12px] text-muted max-tablet:col-span-full" dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt, locale)}</time>
        <h2 className="min-w-0 font-sans text-[19px] font-medium transition-colors duration-200 wrap-anywhere group-hover:text-accent max-tablet:text-[17px]" lang={title.language}>{title.text}</h2>
        <Arrow diagonal className="text-accent" />
      </Link>
    );
  })}</div>;
}
