import AppFeature from "../components/app-feature";
import Download from "../components/download";
import { DetailRow, PageHeading, Section } from "../components/page-layout";
import { Accent } from "../components/ui";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata() {
  const { metadata } = getMessages(await getLocale());
  return { title: metadata.appTitle, description: metadata.appDescription };
}

export default async function AppPage() {
  const locale = await getLocale();
  const { appPage: text } = getMessages(locale);
  return (
    <>
      <PageHeading eyebrow={text.eyebrow} title={<>{text.heading}<br /><Accent>{text.accent}</Accent></>} intro={text.intro} />
      <AppFeature locale={locale} />
      <Section>
        {text.details.map((item, index) => <DetailRow key={index} as="div" index={index} title={item.title} copy={item.copy} />)}
      </Section>
      <Download locale={locale} />
    </>
  );
}
