import { getPublishedPosts } from "@/lib/posts";
import Updates from "../components/updates";
import Download from "../components/download";
import { PageHeading, Section } from "../components/page-layout";
import { Accent } from "../components/ui";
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
      <PageHeading eyebrow={text.eyebrow} title={<>{text.heading}<br /><Accent>{text.accent}</Accent></>} intro={text.intro} />
      <Section tight><Updates posts={posts} locale={locale} /></Section>
      <Download locale={locale} />
    </>
  );
}
