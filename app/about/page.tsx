import Image from "next/image";
import Download from "../components/download";
import { Container, PageHeading, Section, SectionHeading, SectionTitle } from "../components/page-layout";
import { Accent } from "../components/ui";
import { instagramUrl } from "@/lib/brand";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata() {
  const { metadata } = getMessages(await getLocale());
  return { title: metadata.storyTitle, description: metadata.storyDescription };
}

export default async function AboutPage() {
  const locale = await getLocale();
  const { storyPage: text } = getMessages(locale);
  return (
    <>
      <PageHeading eyebrow={text.eyebrow} title={<>{text.heading}<br /><Accent>{text.accent}</Accent></>} intro={text.intro} />
      <Section className="grid grid-cols-[1fr_1fr] items-center gap-20 max-tablet:grid-cols-[1fr] max-tablet:gap-8.75">
        <div className="relative min-h-105 max-tablet:min-h-75"><Image className="object-cover saturate-50" src="/images/football-training.jpg" alt={text.imageAlt} fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
        <div>
          <SectionTitle eyebrow={text.storyEyebrow}>{text.storyHeading}<br /><em>{text.storyAccent}</em></SectionTitle>
          {[text.storyFirst, text.storySecond, text.storyThird].map(paragraph => <p key={paragraph} className="mt-5.5 text-[17px] text-muted">{paragraph}</p>)}
        </div>
      </Section>
      <Container as="section" className="border-t border-line py-17.5">
        <blockquote className="mb-7 max-w-212.5 font-heading text-[clamp(30px,4vw,52px)] leading-[1.15]">&ldquo;{text.quote}&rdquo;</blockquote>
        <cite className="text-[13px] not-italic text-accent">Jimmy Högberg<span className="mt-1.5 block text-[12px] text-muted">{text.credit}</span></cite>
      </Container>
      <Section id="contact">
        <SectionHeading eyebrow={text.contactEyebrow} title={<>{text.contactHeading} <Accent>{text.contactAccent}</Accent></>} action={{ href: instagramUrl, label: text.contactLink, variant: "outline" }} />
        <p className="text-muted">{text.contactCopy}</p>
      </Section>
      <Download locale={locale} />
    </>
  );
}
