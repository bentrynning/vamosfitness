import Image from "next/image";
import Download from "../components/download";
import { ButtonLink } from "../components/ui";
import { Arrow } from "../components/brand";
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
      <section className="wrap page-heading"><p className="eyebrow">{text.eyebrow}</p><h1>{text.heading}<br /><em className="accent">{text.accent}</em></h1><p>{text.intro}</p></section>
      <section className="wrap section story-section">
        <div className="story-photo"><Image src="/images/football-training.jpg" alt={text.imageAlt} fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
        <div className="story-copy"><p className="eyebrow">{text.storyEyebrow}</p><h2>{text.storyHeading}<br /><em>{text.storyAccent}</em></h2><p>{text.storyFirst}</p><p>{text.storySecond}</p><p>{text.storyThird}</p></div>
      </section>
      <section className="wrap quote"><blockquote>&ldquo;{text.quote}&rdquo;</blockquote><cite>Jimmy Högberg<span>{text.credit}</span></cite></section>
      <section id="contact" className="wrap section"><div className="section-heading"><div><p className="eyebrow">{text.contactEyebrow}</p><h2>{text.contactHeading} <em className="accent">{text.contactAccent}</em></h2></div><ButtonLink href={instagramUrl} variant="outline">{text.contactLink} <Arrow diagonal /></ButtonLink></div><p className="muted">{text.contactCopy}</p></section>
      <Download locale={locale} />
    </>
  );
}
