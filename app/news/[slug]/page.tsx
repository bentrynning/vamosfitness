import { db } from "@/db";
import { contentItems } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatDate, getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { getPostField } from "@/lib/post-localization";
import { getTextFormat } from "@/lib/rich-text";
import Download from "@/app/components/download";
import RichContent from "@/app/components/rich-content";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const [post] = await db.select().from(contentItems)
    .where(and(eq(contentItems.type, "posts"), eq(contentItems.slug, slug), eq(contentItems.published, true))).limit(1);
  return { title: post ? getPostField(post.data, "title", locale).text : getMessages(locale).metadata.missingUpdate };
}

export default async function NewsPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const [post] = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, "posts"), eq(contentItems.slug, slug)))
    .limit(1);

  if (!post || !post.published) notFound();

  const title = getPostField(post.data, "title", locale);
  const content = getPostField(post.data, "content", locale);
  const { news: text } = getMessages(locale);

  return (
    <>
      <article className="wrap article">
        <Link href="/news" className="button button-text">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          {text.allUpdates}
        </Link>
        <p className="eyebrow">
          <time dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt, locale)}</time> / {text.from}
        </p>
        <h1 lang={title.language}>{title.text}</h1>
        <RichContent className="article-body" language={content.language} text={content.text} format={getTextFormat(post.data, content.language === "sv" ? "contentSv" : "content")} />
      </article>
      <Download locale={locale} />
    </>
  );
}
