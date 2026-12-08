import Download from "../components/download";
import Training from "../components/training";
import { Accent, ButtonLink } from "../components/ui";
import { DetailRow, PageHeading, Section } from "../components/page-layout";
import { Arrow } from "../components/brand";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata() {
  const { metadata } = getMessages(await getLocale());
  return { title: metadata.trainingTitle, description: metadata.trainingDescription };
}

export default async function TrainingPage() {
  const locale = await getLocale();
  const { trainingPage: text } = getMessages(locale);
  return (
    <>
      <PageHeading eyebrow={text.eyebrow} title={<>{text.heading}<br /><Accent>{text.accent}</Accent></>} intro={text.intro} />
      <Section tight><Training locale={locale} /></Section>
      <Section tight>
        {text.details.map((item, index) => (
          <DetailRow key={item.id} id={item.id} index={index} title={item.title} copy={item.copy}>
            <ButtonLink href="/#download" variant="text">{text.explore} <Arrow diagonal /></ButtonLink>
          </DetailRow>
        ))}
        <ButtonLink href="/news" variant="outline">{text.latest} <Arrow /></ButtonLink>
      </Section>
      <Download locale={locale} />
    </>
  );
}
