import { db } from "@/db";
import { contentItems } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { postDate } from "@/lib/posts";
import Download from "@/app/components/download";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post] = await db.select().from(contentItems)
    .where(and(eq(contentItems.type, "posts"), eq(contentItems.slug, slug), eq(contentItems.published, true))).limit(1);
  return { title: post ? String(post.data.title) : "Update not found" };
}

export default async function NewsPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post] = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, "posts"), eq(contentItems.slug, slug)))
    .limit(1);

  if (!post || !post.published) notFound();

  const data = post.data;

  return (
    <>
      <article className="wrap article">
        <Link href="/news" className="button button-text">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          All updates
        </Link>
        <p className="eyebrow">
          <time dateTime={post.createdAt.toISOString()}>{postDate(post.createdAt)}</time> / FROM VAMOS
        </p>
        <h1>
          {String(data.title ?? "")}
        </h1>
        <div className="article-body">{String(data.content ?? "")}</div>
      </article>
      <Download />
    </>
  );
}
