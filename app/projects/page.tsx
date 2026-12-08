import Download from "../components/download";
import Training from "../components/training";
import { ButtonLink } from "../components/ui";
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
      <section className="wrap page-heading"><p className="eyebrow">{text.eyebrow}</p><h1>{text.heading}<br /><em className="accent">{text.accent}</em></h1><p>{text.intro}</p></section>
      <section className="wrap section training-section"><Training locale={locale} /></section>
      <section className="wrap section training-section">
        {text.details.map((item, index) => <section id={item.id} className="training-detail" key={item.id}><span>{String(index + 1).padStart(2, "0")}</span><h2>{item.title}</h2><div><p>{item.copy}</p><ButtonLink href="/#download" variant="text">{text.explore} <Arrow diagonal /></ButtonLink></div></section>)}
        <ButtonLink href="/news" variant="outline">{text.latest} <Arrow /></ButtonLink>
      </section>
      <Download locale={locale} />
    </>
  );
}
