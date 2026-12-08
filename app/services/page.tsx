import AppFeature from "../components/app-feature";
import Download from "../components/download";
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
      <section className="wrap page-heading"><p className="eyebrow">{text.eyebrow}</p><h1>{text.heading}<br /><em className="accent">{text.accent}</em></h1><p>{text.intro}</p></section>
      <AppFeature locale={locale} />
      <section className="wrap section">
        {text.details.map((item, index) => <div className="training-detail" key={index}><span>{String(index + 1).padStart(2, "0")}</span><h2>{item.title}</h2><div><p>{item.copy}</p></div></div>)}
      </section>
      <Download locale={locale} />
    </>
  );
}
