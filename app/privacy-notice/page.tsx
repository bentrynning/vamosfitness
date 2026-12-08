import { Article, ArticleTitle } from "@/app/components/page-layout";
import RichContent from "@/app/components/rich-content";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { getPostField } from "@/lib/post-localization";
import { getPrivacyContent } from "@/lib/site-content-server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { metadata } = getMessages(await getLocale());
  return { title: metadata.privacyTitle, description: metadata.privacyDescription };
}

export default async function PrivacyNoticePage() {
  const [locale, notice] = await Promise.all([getLocale(), getPrivacyContent()]);
  const { metadata } = getMessages(locale);
  const content = getPostField(notice, "content", locale);

  return (
    <Article>
      <ArticleTitle>{metadata.privacyTitle}</ArticleTitle>
      <RichContent article format="markdown" className="max-tablet:text-[16px]" language={content.language} text={content.text} />
    </Article>
  );
}
