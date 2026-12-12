import { db } from "@/db";
import { contentItems } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ButtonLink, Eyebrow } from "@/app/components/ui";
import { Article, ArticleTitle } from "@/app/components/page-layout";
import { formatDate, getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { getPostField } from "@/lib/post-localization";
import { getTextFormat } from "@/lib/rich-text";
import { getArticleInstagramMedia } from "@/lib/instagram";
import Download from "@/app/components/download";
import InstagramMedia from "@/app/components/instagram-media";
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
  const media = getArticleInstagramMedia(post.data.instagramMediaUrl);
  const { news: text, instagram } = getMessages(locale);

  return (
    <>
      <Article>
        <ButtonLink href="/news" variant="text">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          {text.allUpdates}
        </ButtonLink>
        <Eyebrow className="mt-11.25 text-accent">
          <time dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt, locale)}</time> / {text.from}
        </Eyebrow>
        <ArticleTitle lang={title.language}>{title.text}</ArticleTitle>
        <RichContent article className="max-tablet:text-[16px]" language={content.language} text={content.text} format={getTextFormat(post.data, content.language === "sv" ? "contentSv" : "content")} />
        {media && <div className="mt-8"><InstagramMedia {...media} label={title.text} error={instagram.articleMediaError} className="max-h-[80svh]" /></div>}
      </Article>
      <Download locale={locale} />
    </>
  );
}
