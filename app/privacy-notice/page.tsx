import ReactMarkdown from "react-markdown";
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
    <article className="wrap article privacy-article">
      <h1>{metadata.privacyTitle}</h1>
      <div className="privacy-body" lang={content.language}>
        <ReactMarkdown>{content.text}</ReactMarkdown>
      </div>
    </article>
  );
}
