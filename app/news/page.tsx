import { getPublishedPosts } from "@/lib/posts";
import Updates from "../components/updates";
import Download from "../components/download";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { metadata } = getMessages(await getLocale());
  return { title: metadata.newsTitle, description: metadata.newsDescription };
}

export default async function NewsPage() {
  const [posts, locale] = await Promise.all([getPublishedPosts(), getLocale()]);
  const { news: text } = getMessages(locale);
  return (
    <>
      <section className="wrap page-heading"><p className="eyebrow">{text.eyebrow}</p><h1>{text.heading}<br /><em className="accent">{text.accent}</em></h1><p>{text.intro}</p></section>
      <section className="wrap section training-section"><Updates posts={posts} locale={locale} /></section>
      <Download locale={locale} />
    </>
  );
}
